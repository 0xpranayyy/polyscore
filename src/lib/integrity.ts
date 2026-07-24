import type { WalletStats } from "./scoring";
import type { RiskGrade } from "./types";

export type IntegritySeverity = "info" | "caution" | "severe";

export interface IntegrityFlag {
  key: string;
  severity: IntegritySeverity;
  label: string;
  detail: string;
}

const GRADE_ORDER: RiskGrade[] = ["D", "CCC", "B", "BB", "BBB", "A", "AA", "AAA"];

export function capGrade(grade: RiskGrade, cap: RiskGrade): RiskGrade {
  return GRADE_ORDER.indexOf(grade) > GRADE_ORDER.indexOf(cap) ? cap : grade;
}

/**
 * Heuristic integrity screen. This is NOT Sybil resistance or wash-trade
 * proof — the public Polymarket API exposes no counterparty identity, so
 * true wash-trading between two wallets one entity controls cannot be
 * detected from this data source. These are honest, narrow signals that a
 * wallet's history doesn't yet support high confidence, surfaced
 * transparently rather than silently baked into the numeric score.
 */
export function computeIntegrity(stats: WalletStats): {
  flags: IntegrityFlag[];
  gradeCap: RiskGrade | null;
} {
  const flags: IntegrityFlag[] = [];
  let cap: RiskGrade | null = null;
  const applyCap = (grade: RiskGrade) => {
    cap = cap === null ? grade : capGrade(cap, grade);
  };

  // 1. Insufficient history — a brand-new wallet cannot have earned AAA yet,
  // regardless of what its early numbers say.
  const ageDays = stats.yearsActive * 365.25;
  if (ageDays < 10) {
    flags.push({
      key: "insufficientHistory",
      severity: "severe",
      label: "Very new wallet",
      detail: `First activity ${ageDays.toFixed(1)} days ago — too little history for a high-confidence grade.`,
    });
    applyCap("BB");
  } else if (ageDays < 30) {
    flags.push({
      key: "insufficientHistory",
      severity: "caution",
      label: "New wallet",
      detail: `First activity ${Math.round(ageDays)} days ago — grade capped until 30 days of history accumulate.`,
    });
    applyCap("BBB");
  }

  // 2. Thin resolved-market sample — accuracy on <5 resolutions is not
  // statistically meaningful.
  const resolved = stats.wins + stats.losses;
  if (resolved < 5) {
    flags.push({
      key: "thinTrackRecord",
      severity: "caution",
      label: "Thin track record",
      detail: `Only ${resolved} resolved market${resolved === 1 ? "" : "s"} observed — accuracy is not yet statistically meaningful.`,
    });
    applyCap("A");
  }

  // 3. Narrow concentration — most volume in one market with heavy trade
  // count resembles self-trading more than genuine price discovery.
  const volByMarket = new Map<string, number>();
  for (const t of stats.trades) {
    volByMarket.set(
      t.conditionId,
      (volByMarket.get(t.conditionId) ?? 0) + (t.usdcSize || 0)
    );
  }
  const topMarketVol = Math.max(0, ...volByMarket.values());
  const topShare = stats.totalVolume > 0 ? topMarketVol / stats.totalVolume : 0;
  if (topShare >= 0.6 && stats.trades.length >= 30) {
    flags.push({
      key: "narrowConcentration",
      severity: "caution",
      label: "Concentrated in one market",
      detail: `${Math.round(topShare * 100)}% of volume is in a single market across ${stats.trades.length} trades — consistent with wash-trading patterns, though not proof of it.`,
    });
    applyCap("BBB");
  }

  // 4. Round-number bias — bots and self-trades often use suspiciously
  // uniform bet sizes.
  const buys = stats.trades.filter((t) => t.side === "BUY" && (t.usdcSize || 0) > 0);
  if (buys.length >= 20) {
    const roundCount = buys.filter((b) => Math.round(b.usdcSize) % 50 === 0).length;
    const roundShare = roundCount / buys.length;
    if (roundShare >= 0.85) {
      flags.push({
        key: "roundNumberBias",
        severity: "info",
        label: "Uniform position sizing",
        detail: `${Math.round(roundShare * 100)}% of buys are round multiples of $50 — often automated, not necessarily suspicious on its own.`,
      });
      applyCap("A");
    }
  }

  // 5. Burst trading — many trades in a tight time window is a bot/wash
  // signature rather than organic decision-making.
  const timestamps = stats.trades.map((t) => t.timestamp).sort((a, b) => a - b);
  let maxBurst = 0;
  let left = 0;
  for (let right = 0; right < timestamps.length; right++) {
    while (timestamps[right] - timestamps[left] > 10) left++;
    maxBurst = Math.max(maxBurst, right - left + 1);
  }
  if (maxBurst >= 20) {
    flags.push({
      key: "burstTrading",
      severity: "severe",
      label: "Automated burst trading",
      detail: `${maxBurst} trades executed within a single 10-second window — very unlikely to be manual decision-making.`,
    });
    applyCap("BB");
  }

  return { flags, gradeCap: cap };
}
