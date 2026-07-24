import { categorize } from "./categories";
import { capGrade, computeIntegrity } from "./integrity";
import type {
  AdvancedMetrics,
  CategoryExposure,
  Confidence,
  PmActivity,
  PmPosition,
  PortfolioHealth,
  RiskGrade,
  RiskLevel,
  ScoreComponent,
  TimelinePoint,
  WalletProfile,
  WalletSummary,
} from "./types";

const DAY = 86_400;
const MONTH_MS = 30.44 * 86_400_000;

// ---------- small math helpers ----------

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** Saturating map of x onto 0-100 where `half` scores 50. */
const sat = (x: number, half: number) => (100 * x) / (x + half);

const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;

const std = (xs: number[]) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

const monthKey = (tsSec: number) => {
  const d = new Date(tsSec * 1000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

// ---------- intermediate stats derived from raw data ----------

export interface WalletStats {
  trades: PmActivity[];
  firstTs: number | null;
  lastTs: number | null;
  yearsActive: number;
  activeMonths: number;
  monthsSpan: number;
  tradesPerMonth: number;
  marketsTraded: number;
  totalVolume: number;
  cashIn: number;
  cashOut: number;
  totalPnl: number;
  roi: number | null;
  maxDrawdown: number;
  recoveryScore: number | null;
  monthlyReturns: number[];
  profitableMonthShare: number;
  sharpe: number | null;
  sortino: number | null;
  volatility: number | null;
  wins: number;
  losses: number;
  winRate: number | null;
  avgHoldDays: number | null;
  avgBuyPrice: number | null;
  conviction: number | null;
  sizingConsistency: number;
  concentration: number;
  exposureShare: number;
  categories: CategoryExposure[];
  peakDeployed: number;
  capitalEfficiency: number | null;
  successStreak: number;
  currentStreak: number;
  executionQuality: number | null;
  liquidityScore: number;
  portfolioValue: number;
}

export function computeStats(
  events: PmActivity[],
  positions: PmPosition[],
  portfolioValue: number,
  nowMs = Date.now(),
  firstTsOverride: number | null = null
): WalletStats {
  const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);
  const trades = sorted.filter((e) => e.type === "TRADE");

  // The override may only extend history backwards — the ASC endpoint has
  // been observed returning timestamps later than events in the window.
  const windowFirst = sorted[0]?.timestamp ?? null;
  const firstTs =
    firstTsOverride !== null && windowFirst !== null
      ? Math.min(firstTsOverride, windowFirst)
      : (firstTsOverride ?? windowFirst);
  const lastTs = sorted[sorted.length - 1]?.timestamp ?? null;
  const yearsActive = firstTs ? (nowMs / 1000 - firstTs) / (365.25 * DAY) : 0;

  const activeMonthSet = new Set(trades.map((t) => monthKey(t.timestamp)));
  const monthsSpan = firstTs
    ? Math.max(1, Math.ceil((nowMs - firstTs * 1000) / MONTH_MS))
    : 1;
  const activeMonths = activeMonthSet.size;
  const tradesPerMonth = trades.length / Math.max(1, activeMonths);

  const marketSet = new Set(trades.map((t) => t.conditionId));

  // Average-cost position accounting per market. Buying moves cash into
  // open basis (not a loss); selling/redeeming realizes PnL against that
  // basis. The equity curve tracks cumulative REALIZED PnL, so drawdown
  // measures actual value destruction, not capital deployment.
  const lots = new Map<string, { shares: number; basis: number }>();
  let cashIn = 0;
  let cashOut = 0;
  let realized = 0; // cumulative realized PnL
  let openBasis = 0; // cost basis of everything still held
  let peakDeployed = 0;
  let peakRealized = 0;
  let maxDd = 0;
  let troughAfterPeak = 0;
  let recoveredFrac: number | null = null;
  const monthlyPnl = new Map<string, number>();

  for (const e of sorted) {
    const usd = e.usdcSize || 0;
    const isOutlay =
      (e.type === "TRADE" && e.side === "BUY") || e.type === "SPLIT";
    const lot = lots.get(e.conditionId) ?? { shares: 0, basis: 0 };
    let eventPnl = 0;
    if (isOutlay) {
      cashIn += usd;
      lot.shares += e.size || 0;
      lot.basis += usd;
      openBasis += usd;
    } else {
      cashOut += usd;
      const hadBasis = lot.basis > 0 || lot.shares > 0;
      let basisOut: number;
      if (e.type === "REDEEM") {
        // Market resolved: any shares left in this market are worthless,
        // so retire the whole remaining basis against the payout.
        basisOut = lot.basis;
        lot.shares = 0;
        lot.basis = 0;
      } else {
        const frac = lot.shares > 0 ? Math.min(1, (e.size || 0) / lot.shares) : 0;
        basisOut = lot.basis * frac;
        lot.shares = Math.max(0, lot.shares - (e.size || 0));
        lot.basis -= basisOut;
      }
      openBasis -= basisOut;
      // Exits of positions bought before the observed window have no tracked
      // basis; treat them as neutral rather than booking fake profit.
      eventPnl = hadBasis ? usd - basisOut : 0;
      realized += eventPnl;
      const k = monthKey(e.timestamp);
      monthlyPnl.set(k, (monthlyPnl.get(k) ?? 0) + eventPnl);
    }
    lots.set(e.conditionId, lot);
    peakDeployed = Math.max(peakDeployed, openBasis);
    if (realized > peakRealized) {
      peakRealized = realized;
      troughAfterPeak = realized;
    }
    troughAfterPeak = Math.min(troughAfterPeak, realized);
    const base = Math.max(peakDeployed, peakRealized, 1);
    maxDd = Math.max(maxDd, (peakRealized - realized) / base);
  }

  // Mark held positions to market at the end so open losses count.
  const unrealized = portfolioValue - openBasis;
  const finalEquity = realized + unrealized;
  const ddBase = Math.max(peakDeployed, peakRealized, 1);
  maxDd = Math.max(maxDd, clamp((peakRealized - finalEquity) / ddBase, 0, 1));
  maxDd = clamp(maxDd, 0, 1);
  if (peakRealized - troughAfterPeak > 0) {
    recoveredFrac = clamp(
      (finalEquity - troughAfterPeak) / (peakRealized - troughAfterPeak),
      0,
      1
    );
  }

  const totalPnl = finalEquity;
  const roi = cashIn > 1 ? totalPnl / cashIn : null;
  const capitalEfficiency = peakDeployed > 1 ? totalPnl / peakDeployed : null;

  // Monthly realized returns for Sharpe/Sortino/consistency.
  const returnsBase = Math.max(peakDeployed, 100);
  const monthlyReturns = [...monthlyPnl.values()].map((p) => p / returnsBase);
  const profitableMonthShare = monthlyReturns.length
    ? monthlyReturns.filter((r) => r > 0).length / monthlyReturns.length
    : 0;
  const mR = mean(monthlyReturns);
  const sR = std(monthlyReturns);
  const downside = std(monthlyReturns.filter((r) => r < 0));
  const enoughMonths = monthlyReturns.length >= 3;
  const sharpe = enoughMonths && sR > 0 ? (mR / sR) * Math.sqrt(12) : null;
  const sortino =
    enoughMonths && downside > 0 ? (mR / downside) * Math.sqrt(12) : null;
  const volatility = enoughMonths ? sR : null;

  // Market outcomes. Resolution wins: REDEEMs and redeemable positions.
  // Resolution losses: held positions priced to ~zero. Markets exited before
  // resolution (no holding left) count by round-trip profitability, so
  // sold-at-loss markets aren't silently dropped.
  // Positions cover the wallet's whole life but REDEEM events only the
  // observed activity window; restrict position-derived outcomes to markets
  // ending inside the window so wins and losses are counted over the same
  // period.
  const windowStart = sorted[0]?.timestamp ?? 0;
  const inWindow = (p: PmPosition) =>
    !p.endDate || new Date(p.endDate).getTime() / 1000 >= windowStart;

  const winIds = new Set<string>();
  // Losing sides of resolved markets are also flagged redeemable (for $0),
  // so require an actual payout / winning price before counting a win.
  for (const e of sorted)
    if (e.type === "REDEEM" && (e.usdcSize || 0) > 0) winIds.add(e.conditionId);
  for (const p of positions)
    if (p.redeemable && p.curPrice >= 0.5 && inWindow(p))
      winIds.add(p.conditionId);
  const lossIds = new Set<string>();
  const heldIds = new Set(positions.map((p) => p.conditionId));
  for (const p of positions) {
    if (p.curPrice <= 0.005 && p.currentValue <= 0.01 && inWindow(p)) {
      lossIds.add(p.conditionId);
    }
  }
  const netByMarket = new Map<string, number>();
  for (const e of sorted) {
    const usd = e.usdcSize || 0;
    const signed =
      (e.type === "TRADE" && e.side === "BUY") || e.type === "SPLIT"
        ? -usd
        : usd;
    netByMarket.set(e.conditionId, (netByMarket.get(e.conditionId) ?? 0) + signed);
  }
  for (const [id, net] of netByMarket) {
    if (winIds.has(id) || lossIds.has(id) || heldIds.has(id)) continue;
    if (net > 0.5) winIds.add(id);
    else if (net < -0.5) lossIds.add(id);
  }
  for (const id of winIds) lossIds.delete(id);
  const wins = winIds.size;
  const losses = lossIds.size;
  const winRate = wins + losses >= 5 ? wins / (wins + losses) : null;

  // Streaks over resolved positions ordered by last touch time.
  const lastTouch = new Map<string, number>();
  for (const e of sorted) lastTouch.set(e.conditionId, e.timestamp);
  const resolved = [...winIds, ...lossIds]
    .map((id) => ({ id, ts: lastTouch.get(id) ?? 0, won: winIds.has(id) }))
    .sort((a, b) => a.ts - b.ts);
  let successStreak = 0;
  let run = 0;
  for (const r of resolved) {
    run = r.won ? run + 1 : 0;
    successStreak = Math.max(successStreak, run);
  }
  let currentStreak = 0;
  for (let i = resolved.length - 1; i >= 0 && resolved[i].won; i--) {
    currentStreak++;
  }

  // Hold time: first buy -> last exit per market.
  const firstBuy = new Map<string, number>();
  const lastExit = new Map<string, number>();
  for (const e of sorted) {
    if (e.type === "TRADE" && e.side === "BUY" && !firstBuy.has(e.conditionId))
      firstBuy.set(e.conditionId, e.timestamp);
    if ((e.type === "TRADE" && e.side === "SELL") || e.type === "REDEEM")
      lastExit.set(e.conditionId, e.timestamp);
  }
  const holds: number[] = [];
  for (const [id, buyTs] of firstBuy) {
    const exitTs = lastExit.get(id);
    if (exitTs && exitTs > buyTs) holds.push((exitTs - buyTs) / DAY);
  }
  const avgHoldDays = holds.length ? mean(holds) : null;

  const buys = trades.filter((t) => t.side === "BUY" && t.price > 0);
  const avgBuyPrice = buys.length ? mean(buys.map((b) => b.price)) : null;
  const conviction = buys.length
    ? mean(buys.map((b) => Math.abs(b.price - 0.5) * 2))
    : null;

  // Sizing regularity: penalize erratic bet sizes (coefficient of variation).
  const buySizes = buys.map((b) => b.usdcSize).filter((s) => s > 0);
  const cv = buySizes.length >= 5 ? std(buySizes) / Math.max(mean(buySizes), 1e-9) : 1;
  const sizingConsistency = clamp(1 / (1 + cv), 0, 1);

  // Concentration (HHI) of current open exposure.
  const open = positions.filter((p) => !p.redeemable && p.currentValue > 0.01);
  const totalOpen = open.reduce((a, p) => a + p.currentValue, 0);
  const concentration =
    totalOpen > 0
      ? open.reduce((a, p) => a + (p.currentValue / totalOpen) ** 2, 0)
      : 0;
  const bankroll = Math.max(portfolioValue, 1);
  const exposureShare = clamp(totalOpen / bankroll, 0, 1);

  // Category mix by traded volume.
  const catAgg = new Map<string, { trades: number; volume: number }>();
  for (const t of trades) {
    const cat = categorize(`${t.eventSlug ?? ""} ${t.slug ?? ""} ${t.title ?? ""}`);
    const cur = catAgg.get(cat) ?? { trades: 0, volume: 0 };
    cur.trades += 1;
    cur.volume += t.usdcSize || 0;
    catAgg.set(cat, cur);
  }
  const catVolume = [...catAgg.values()].reduce((a, c) => a + c.volume, 0);
  const categories: CategoryExposure[] = [...catAgg.entries()]
    .map(([category, v]) => ({
      category,
      trades: v.trades,
      volume: v.volume,
      share: catVolume > 0 ? v.volume / catVolume : 0,
    }))
    .sort((a, b) => b.volume - a.volume);

  // Execution quality: among resolved markets, average entry price on wins
  // (cheaper entries on winners = better edge capture).
  const buyPriceByMarket = new Map<string, number[]>();
  for (const b of buys) {
    const arr = buyPriceByMarket.get(b.conditionId) ?? [];
    arr.push(b.price);
    buyPriceByMarket.set(b.conditionId, arr);
  }
  const winEntries: number[] = [];
  for (const id of winIds) {
    const arr = buyPriceByMarket.get(id);
    if (arr?.length) winEntries.push(mean(arr));
  }
  const executionQuality = winEntries.length >= 5 ? 1 - mean(winEntries) : null;

  // Liquidity behavior: variety of order flow (sells, merges) vs pure buy-and-hold.
  const sells = trades.filter((t) => t.side === "SELL").length;
  const merges = sorted.filter((e) => e.type === "MERGE").length;
  const liquidityScore = trades.length
    ? clamp((sells + merges * 2) / trades.length, 0, 1)
    : 0;

  const totalVolume = trades.reduce((a, t) => a + (t.usdcSize || 0), 0);

  return {
    trades,
    firstTs,
    lastTs,
    yearsActive,
    activeMonths,
    monthsSpan,
    tradesPerMonth,
    marketsTraded: marketSet.size,
    totalVolume,
    cashIn,
    cashOut,
    totalPnl,
    roi,
    maxDrawdown: maxDd,
    recoveryScore: recoveredFrac,
    monthlyReturns,
    profitableMonthShare,
    sharpe,
    sortino,
    volatility,
    wins,
    losses,
    winRate,
    avgHoldDays,
    avgBuyPrice,
    conviction,
    sizingConsistency,
    concentration,
    exposureShare,
    categories,
    peakDeployed,
    capitalEfficiency,
    successStreak,
    currentStreak,
    executionQuality,
    liquidityScore,
    portfolioValue,
  };
}

// ---------- component scoring (each 0-100) ----------

function scoreComponents(s: WalletStats): ScoreComponent[] {
  const consistencyRatio = s.activeMonths / s.monthsSpan;
  const consistency =
    0.6 * (100 * consistencyRatio) + 0.4 * sat(s.activeMonths, 6);

  // Accuracy: 50 is the coin-flip baseline; reward above, punish below.
  const accuracy =
    s.winRate === null ? 50 : clamp(50 + (s.winRate - 0.5) * 160, 0, 100);

  const roiScore =
    s.roi === null ? 50 : clamp(50 + Math.sign(s.roi) * sat(Math.abs(s.roi) * 100, 25), 0, 100);
  const profitability =
    s.roi === null
      ? 50
      : clamp(0.7 * roiScore + 0.3 * (s.totalPnl > 0 ? 100 : 20), 0, 100);

  const holdScore =
    s.avgHoldDays === null
      ? 50
      : s.avgHoldDays < 0.1
        ? 35
        : clamp(100 - Math.abs(Math.log10(s.avgHoldDays / 7)) * 30, 30, 100);
  const positionMgmt = 0.5 * holdScore + 0.5 * (s.sizingConsistency * 100);

  const exposurePenalty = s.exposureShare > 0.9 ? 25 : s.exposureShare > 0.7 ? 12 : 0;
  const volPenalty =
    s.volatility === null ? 0 : clamp(s.volatility * 150, 0, 35);
  const riskMgmt = clamp(90 - exposurePenalty - volPenalty, 0, 100);

  const drawdown = clamp(100 - s.maxDrawdown * 140, 0, 100);

  const effectiveCats = s.categories.filter((c) => c.share >= 0.03).length;
  const catHhi = s.categories.reduce((a, c) => a + c.share ** 2, 0);
  const diversification = clamp(
    0.6 * sat(effectiveCats, 2) + 0.4 * (100 * (1 - catHhi)),
    0,
    100
  );

  const participation = sat(s.marketsTraded, 40);

  const walletAge = clamp((s.yearsActive / 3) * 100, 0, 100);

  const liquidity = clamp(30 + s.liquidityScore * 120, 0, 100);

  const c = (
    key: string,
    label: string,
    weight: number,
    score: number,
    detail: string
  ): ScoreComponent => ({ key, label, weight, score: Math.round(clamp(score, 0, 100)), detail });

  return [
    c("consistency", "Trading Consistency", 0.15, consistency,
      `Active in ${s.activeMonths} of ${s.monthsSpan} months since first trade`),
    c("accuracy", "Prediction Accuracy", 0.2, accuracy,
      s.winRate === null
        ? "Not enough resolved markets yet"
        : `Won ${s.wins} of ${s.wins + s.losses} resolved markets (${Math.round((s.winRate ?? 0) * 100)}%)`),
    c("profitability", "Profitability", 0.15, profitability,
      s.roi === null
        ? "No meaningful capital deployed yet"
        : `Total PnL $${s.totalPnl.toFixed(0)} on $${s.cashIn.toFixed(0)} deployed (ROI ${(s.roi * 100).toFixed(1)}%)`),
    c("positionMgmt", "Position Management", 0.1, positionMgmt,
      s.avgHoldDays === null
        ? "No completed round-trips observed"
        : `Avg hold ${s.avgHoldDays.toFixed(1)} days, sizing consistency ${(s.sizingConsistency * 100).toFixed(0)}%`),
    c("riskMgmt", "Risk Management", 0.12, riskMgmt,
      `${Math.round(s.exposureShare * 100)}% of bankroll at risk, monthly volatility ${s.volatility === null ? "n/a" : (s.volatility * 100).toFixed(1) + "%"}`),
    c("drawdown", "Drawdown", 0.1, drawdown,
      `Maximum drawdown ${(s.maxDrawdown * 100).toFixed(1)}% of peak deployed capital`),
    c("diversification", "Diversification", 0.08, diversification,
      `${effectiveCats} meaningful market categories`),
    c("participation", "Market Participation", 0.05, participation,
      `${s.marketsTraded} distinct markets traded`),
    c("walletAge", "Wallet Age", 0.03, walletAge,
      `${s.yearsActive.toFixed(1)} years since first activity`),
    c("liquidity", "Liquidity Behavior", 0.02, liquidity,
      `Active order flow score ${(s.liquidityScore * 100).toFixed(0)}/100`),
  ];
}

export function componentsToScore(components: ScoreComponent[]): number {
  const weighted = components.reduce((a, c) => a + c.score * c.weight, 0);
  return Math.round(300 + weighted * 6.5);
}

export function gradeFor(score: number): RiskGrade {
  if (score >= 860) return "AAA";
  if (score >= 810) return "AA";
  if (score >= 750) return "A";
  if (score >= 690) return "BBB";
  if (score >= 630) return "BB";
  if (score >= 560) return "B";
  if (score >= 470) return "CCC";
  return "D";
}

function healthFor(s: WalletStats): PortfolioHealth {
  let pts = 0;
  pts += s.maxDrawdown < 0.12 ? 2 : s.maxDrawdown < 0.3 ? 1 : 0;
  pts += s.concentration < 0.25 ? 2 : s.concentration < 0.5 ? 1 : 0;
  pts += s.exposureShare < 0.6 ? 1 : 0;
  pts += (s.roi ?? 0) > 0 ? 2 : (s.roi ?? 0) > -0.1 ? 1 : 0;
  pts += s.profitableMonthShare > 0.55 ? 1 : 0;
  if (pts >= 7) return "Excellent";
  if (pts >= 5) return "Good";
  if (pts >= 3) return "Average";
  if (pts >= 2) return "Risky";
  return "Critical";
}

function riskLevelFor(s: WalletStats): RiskLevel {
  let pts = 0;
  if (s.maxDrawdown > 0.35) pts += 2;
  else if (s.maxDrawdown > 0.15) pts += 1;
  if (s.concentration > 0.5) pts += 2;
  else if (s.concentration > 0.25) pts += 1;
  if (s.exposureShare > 0.85) pts += 1;
  if ((s.volatility ?? 0) > 0.2) pts += 1;
  if (pts >= 4) return "High";
  if (pts >= 3) return "Elevated";
  if (pts >= 1) return "Moderate";
  return "Low";
}

function traderDna(s: WalletStats): string[] {
  const dna: string[] = [];
  const top = s.categories[0];
  if (top && top.share >= 0.45 && top.category !== "Other")
    dna.push(`${top.category} Specialist`);
  if (s.avgHoldDays !== null) {
    if (s.avgHoldDays < 1.5) dna.push("Scalper");
    else if (s.avgHoldDays > 30) dna.push("Long-term Investor");
  }
  if (s.avgBuyPrice !== null) {
    if (s.avgBuyPrice <= 0.35) dna.push("Contrarian");
    else if (s.avgBuyPrice >= 0.65) dna.push("Momentum Trader");
  }
  if (s.liquidityScore > 0.6 && s.tradesPerMonth > 200) dna.push("Market Maker");
  if (s.concentration > 0.5 || s.exposureShare > 0.85) dna.push("Aggressive");
  else if (s.maxDrawdown < 0.1 && s.sizingConsistency > 0.5)
    dna.push("Conservative");
  if (!dna.length) dna.push("Generalist");
  return dna.slice(0, 3);
}

function summaryText(sum: Omit<WalletSummary, "summary">): string {
  const acc =
    sum.predictionAccuracy === null
      ? "an unproven resolution record"
      : `${Math.round(sum.predictionAccuracy * 100)}% prediction accuracy`;
  const pnl =
    sum.totalPnl >= 0
      ? `$${Math.round(sum.totalPnl).toLocaleString()} in lifetime profit`
      : `$${Math.round(-sum.totalPnl).toLocaleString()} in lifetime losses`;
  const age =
    sum.yearsActive >= 1
      ? `${sum.yearsActive.toFixed(1)} years`
      : sum.yearsActive * 12 >= 2
        ? `${Math.floor(sum.yearsActive * 12)} months`
        : `${Math.max(1, Math.round(sum.yearsActive * 365.25))} days`;
  return (
    `Grade ${sum.grade} wallet (${sum.score}/950) active ${age} ` +
    `across ${sum.marketsTraded.toLocaleString()} markets, with ${acc}, ${pnl}, ` +
    `${sum.riskLevel.toLowerCase()} risk and ${sum.portfolioHealth.toLowerCase()} portfolio health.`
  );
}

// ---------- timeline ----------

/**
 * Reputation timeline: recompute the score using only activity up to each
 * month end. Position-based inputs (open exposure, resolution outcomes) are
 * only observable "now", so months share today's positions snapshot — the
 * timeline primarily reflects behavioral evolution (consistency, PnL,
 * drawdown, participation).
 */
function buildTimeline(
  events: PmActivity[],
  positions: PmPosition[],
  portfolioValue: number,
  months = 12
): TimelinePoint[] {
  if (!events.length) return [];
  const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);
  const firstMs = sorted[0].timestamp * 1000;
  const points: TimelinePoint[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 1));
    if (end.getTime() < firstMs) continue;
    const cutoff = end.getTime() / 1000;
    const slice = sorted.filter((e) => e.timestamp < cutoff);
    if (!slice.length) continue;
    const stats = computeStats(slice, positions, portfolioValue, end.getTime());
    const score = componentsToScore(scoreComponents(stats));
    const d = new Date(end.getTime() - 1);
    points.push({
      month: monthKey(d.getTime() / 1000),
      label: d.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
      score,
    });
  }
  return points;
}

// ---------- public entry point ----------

export interface LifetimeAggregates {
  pnl: number | null;
  vol: number | null;
  traded: number | null;
}

export function buildProfile(
  address: string,
  events: PmActivity[],
  positions: PmPosition[],
  portfolioValue: number,
  truncated: boolean,
  firstActivityTs: number | null = null,
  lifetime: LifetimeAggregates | null = null
): WalletProfile {
  const stats = computeStats(
    events,
    positions,
    portfolioValue,
    Date.now(),
    firstActivityTs
  );

  // Prefer authoritative lifetime aggregates over window-derived figures —
  // essential for hyperactive wallets whose history exceeds the API window.
  if (lifetime?.pnl !== null && lifetime?.pnl !== undefined) {
    stats.totalPnl = lifetime.pnl;
    if (truncated && lifetime.vol) {
      // Windowed cash flows can't produce a lifetime ROI; approximate capital
      // as half of round-trip volume (buy+sell both count toward vol).
      stats.roi = lifetime.pnl / Math.max(lifetime.vol / 2, 1);
    }
  }
  if (lifetime?.vol) stats.totalVolume = lifetime.vol;
  if (lifetime?.traded) stats.marketsTraded = lifetime.traded;
  const components = scoreComponents(stats);
  const score = componentsToScore(components);
  const rawGrade = gradeFor(score);

  const { flags: integrityFlags, gradeCap } = computeIntegrity(stats);
  const grade = gradeCap ? capGrade(rawGrade, gradeCap) : rawGrade;
  const confidence: Confidence = integrityFlags.some((f) => f.severity === "severe")
    ? "low"
    : integrityFlags.some((f) => f.severity === "caution")
      ? "medium"
      : "high";

  // Auto-generated usernames look like "0x…-1712345"; fall back to pseudonym.
  const rawName = events.find((e) => e.name)?.name;
  const userName =
    (rawName && !rawName.startsWith("0x") ? rawName : null) ??
    events.find((e) => e.pseudonym)?.pseudonym ??
    null;

  const base: Omit<WalletSummary, "summary"> = {
    address,
    userName,
    score,
    grade,
    rawGrade,
    confidence,
    integrityFlags,
    portfolioHealth: healthFor(stats),
    riskLevel: riskLevelFor(stats),
    traderDna: traderDna(stats),
    yearsActive: Number(stats.yearsActive.toFixed(2)),
    marketsTraded: stats.marketsTraded,
    predictionAccuracy: stats.winRate,
    maxDrawdown: Number(stats.maxDrawdown.toFixed(4)),
    totalPnl: Number(stats.totalPnl.toFixed(2)),
    roi: stats.roi === null ? null : Number(stats.roi.toFixed(4)),
    totalVolume: Number(stats.totalVolume.toFixed(2)),
    portfolioValue: Number(portfolioValue.toFixed(2)),
    activeSince: stats.firstTs
      ? new Date(stats.firstTs * 1000).toISOString()
      : null,
    lastActive: stats.lastTs
      ? new Date(stats.lastTs * 1000).toISOString()
      : null,
    tradeCount: stats.trades.length,
  };

  const metrics: AdvancedMetrics = {
    sharpeRatio: stats.sharpe === null ? null : Number(stats.sharpe.toFixed(2)),
    sortinoRatio:
      stats.sortino === null ? null : Number(stats.sortino.toFixed(2)),
    maxDrawdown: Number(stats.maxDrawdown.toFixed(4)),
    volatility:
      stats.volatility === null ? null : Number(stats.volatility.toFixed(4)),
    winRate: stats.winRate === null ? null : Number(stats.winRate.toFixed(4)),
    lossRate:
      stats.winRate === null ? null : Number((1 - stats.winRate).toFixed(4)),
    profitConsistency: Number(stats.profitableMonthShare.toFixed(4)),
    capitalEfficiency:
      stats.capitalEfficiency === null
        ? null
        : Number(stats.capitalEfficiency.toFixed(4)),
    avgHoldDays:
      stats.avgHoldDays === null ? null : Number(stats.avgHoldDays.toFixed(2)),
    tradeFrequency: Number(stats.tradesPerMonth.toFixed(1)),
    positionConcentration: Number(stats.concentration.toFixed(4)),
    marketDiversity: stats.categories.filter((c) => c.share >= 0.03).length,
    successStreak: stats.successStreak,
    currentStreak: stats.currentStreak,
    recoveryScore:
      stats.recoveryScore === null
        ? null
        : Number(stats.recoveryScore.toFixed(4)),
    behavioralConsistency: Number(stats.sizingConsistency.toFixed(4)),
    convictionScore:
      stats.conviction === null ? null : Number(stats.conviction.toFixed(4)),
    executionQuality:
      stats.executionQuality === null
        ? null
        : Number(stats.executionQuality.toFixed(4)),
  };

  const openPositions = positions
    .filter((p) => p.currentValue > 0.01 || p.redeemable)
    .sort((a, b) => b.currentValue - a.currentValue)
    .slice(0, 25);

  return {
    summary: { ...base, summary: summaryText(base) },
    components,
    metrics,
    timeline: buildTimeline(events, positions, portfolioValue),
    categories: stats.categories.map((c) => ({
      ...c,
      volume: Number(c.volume.toFixed(2)),
      share: Number(c.share.toFixed(4)),
    })),
    openPositions,
    dataPoints: {
      activityEvents: events.length,
      positions: positions.length,
      truncated,
    },
    computedAt: new Date().toISOString(),
  };
}
