// PolyScore backtest: does score-at-T predict what actually happens after T?
//
// Methodology:
// - For each wallet, split history at T = firstTs + 60% * (now - firstTs).
// - Compute "score at T" using ONLY events up to T, portfolioValue=0 (to
//   avoid leaking today's mark-to-market price into a historical score),
//   and positions whose market resolved by T (never-yet-resolved positions
//   at T are excluded entirely rather than guessed at).
// - Measure ACTUAL subsequent performance using events after T: net realized
//   cash flow (sells+redeems minus buys), and win rate on markets that
//   resolved strictly after T (so no outcome used was knowable at T).
// - Correlate score-at-T against both.
import { buildProfile } from "../src/lib/scoring.ts";

const DATA_API = "https://data-api.polymarket.com";
const MAX_OFFSET = 3000;
const PAGE = 500;

async function fetchAllActivity(addr) {
  const events = [];
  let offset = 0;
  let truncated = true;
  while (offset <= MAX_OFFSET) {
    const res = await fetch(`${DATA_API}/activity?user=${addr}&limit=${PAGE}&offset=${offset}`);
    const page = await res.json();
    events.push(...page);
    if (page.length < PAGE) { truncated = false; break; }
    offset += PAGE;
  }
  return { events, truncated };
}

async function fetchAllPositions(addr) {
  const positions = [];
  let offset = 0;
  while (offset <= MAX_OFFSET) {
    const res = await fetch(`${DATA_API}/positions?user=${addr}&limit=${PAGE}&offset=${offset}&sortBy=CURRENT`);
    const page = await res.json();
    positions.push(...page);
    if (page.length < PAGE) break;
    offset += PAGE;
  }
  return positions;
}

const WALLETS = [
  "0xae95a2fd8df6b5e621d583157d47412a6b066579",
  "0x7fb23b0d330ea4ac4f3cecce1eb81fb0bfb3ed4b",
  "0x87c67f878e93494918c1a2198fee747b4a1589b7",
  "0x1a3fb05e94caef23e28905767cd603eb574a6dea",
  "0x86a6a0c5a10c3913ef806a31a1c7105f3ca33674",
  "0x07a9bf6d9a913df0e149bb2d652998b57fd832c8",
  "0xce5fd046d90c8f0bde86654560e607eb6600d782",
  "0x1433d9182bd548712a722ffb374d57bb28b0af79",
  "0xd51abd921d2ea76b3ad5fe6959e38c0e75cb17c8",
  "0x789cd0495674e464e94fa9141519288bcd4c3b85",
  "0xfd8ebfa558ad272913307e39c4d1ae1bf48715d8",
  "0xc6bc1debd2a991d8511251302d22e546fef5f729",
  "0x7e01abfa6014486ae386409d2081ace0c73db0b5",
  "0x2a7e5145ba79751f0618c40067174a05005cdec0",
  "0x768c6fa17d2809b50f0b458550b795dee9bc015d",
  "0xe9d709a6721d6a686ae609c54b288facbd2ea1c9",
  "0xda5b51c5342f3f036c8d928be667a2f425598cce",
  "0x9a1f8ce407172a0a3c8d57c92e182d22ace2c925",
  "0xee0ff4a9de23e758e3f8d128b4f25fd6f62c4cf5",
  "0x8ca6e59babbb4a02fd17ffd6f95973f5e8eb241e",
  "0xf3ad8f80006d90a5ba90112a675d13bffd740724",
  "0xf55c1a3c58950d8b03eecc31d1a0d71aefc50afe",
  "0x04059a17569cc586081cfadad1cda190710bda82",
  "0x17b6db364608de19e1de27792d69335101970be9",
  "0xb623ca89bc6e19f24a0e2d5d6013d0db4a034203",
  "0x30a44f8680abc2c983d655660f6ae30eb5050d53",
  "0xab856ec4e602ba8ea4b2c1f99958230aa34a5da3",
  "0x6382e7ba0b12728330c906c125a9d272ac2db820",
  "0xe84a10a04019789b0522009c6a80f17470b35baa",
  "0x5c1b2689be4b6d3a7917a9c76c778fe191364b4f",
  "0x6cb273aa20efc1bee3e14b8641917181d56d99a3",
  "0x8aa739ef6613b1e647fc992b06cf569f5b540d94",
  "0xf42360232040b4ff30aac5f6fc331c2a11652cf8",
  "0x5a656e4948e93b9493a9de1173a23a9bdce259c7",
  "0x7b0c293601629d7f5d347fcbe687257a0458a1aa",
  "0x7c462452ce01b1df54f0558a46e0ccf16527ddac",
  "0x0d50d8b4407447eadb428fe20e48deaa84d8aec0",
  "0xd97db54eee130b96bc41341b198dc379b4a96bf4",
];

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx2 = 0, dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx, dy = ys[i] - my;
    num += dx * dy; dx2 += dx * dx; dy2 += dy * dy;
  }
  return num / Math.sqrt(dx2 * dy2);
}

const results = [];

for (const address of WALLETS) {
  try {
    const [{ events, truncated }, positions] = await Promise.all([
      fetchAllActivity(address),
      fetchAllPositions(address),
    ]);
    if (events.length < 20) continue;
    if (truncated) {
      console.error(`SKIP ${address}: activity truncated at 3500 events — firstTs unreliable`);
      continue;
    }
    const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);
    const firstTs = sorted[0].timestamp;
    const nowSec = Date.now() / 1000;
    const T = firstTs + 0.6 * (nowSec - firstTs);

    const trainEvents = sorted.filter((e) => e.timestamp <= T);
    const testEvents = sorted.filter((e) => e.timestamp > T);
    if (trainEvents.length < 15 || testEvents.length < 5) continue;

    // Positions whose market had already resolved by T — safe to use for
    // the as-of-T score. Never-yet-resolved-at-T positions are excluded
    // entirely (not guessed at) to avoid leaking future outcomes.
    const positionsAsOfT = positions.filter((p) => {
      if (!p.endDate) return false;
      return new Date(p.endDate).getTime() / 1000 <= T;
    });

    const profile = buildProfile(address, trainEvents, positionsAsOfT, 0, false, firstTs, null);
    const scoreAtT = profile.summary.score;
    const gradeAtT = profile.summary.grade;

    // Actual subsequent performance, using only post-T data.
    let testNetCashFlow = 0;
    for (const e of testEvents) {
      const usd = e.usdcSize || 0;
      const isOutlay = (e.type === "TRADE" && e.side === "BUY") || e.type === "SPLIT";
      testNetCashFlow += isOutlay ? -usd : usd;
    }

    // Matches the app's real win-detection logic: a REDEEM event with an
    // actual payout is a win even if the position was claimed and no longer
    // shows as "redeemable" in the current positions snapshot.
    const redeemedWinIds = new Set(
      testEvents.filter((e) => e.type === "REDEEM" && (e.usdcSize || 0) > 0).map((e) => e.conditionId)
    );
    const testPositions = positions.filter((p) => {
      if (!p.endDate) return false;
      const t = new Date(p.endDate).getTime() / 1000;
      return t > T; // resolved strictly after the cutoff — genuinely "future" at T
    });
    let wins = 0, losses = 0;
    const seen = new Set();
    for (const p of testPositions) {
      if (seen.has(p.conditionId)) continue;
      seen.add(p.conditionId);
      if (redeemedWinIds.has(p.conditionId) || (p.redeemable && p.curPrice >= 0.5)) wins++;
      else if (p.curPrice <= 0.005 && p.currentValue <= 0.01) losses++;
    }
    for (const id of redeemedWinIds) {
      if (!seen.has(id)) { seen.add(id); wins++; }
    }
    const testWinRate = wins + losses >= 3 ? wins / (wins + losses) : null;

    results.push({
      address,
      firstTs,
      trainDays: Math.round((T - firstTs) / 86400),
      testDays: Math.round((nowSec - T) / 86400),
      scoreAtT,
      gradeAtT,
      testNetCashFlow: Math.round(testNetCashFlow),
      testWinRate,
      testResolvedCount: wins + losses,
    });
    console.error(`OK  ${address}  score=${scoreAtT} grade=${gradeAtT}  testCashFlow=${Math.round(testNetCashFlow)}  testWinRate=${testWinRate}`);
  } catch (err) {
    console.error(`ERR ${address}: ${err.message}`);
  }
}

console.error(`\n${results.length} wallets qualified for the backtest.\n`);

// Correlation: score-at-T vs subsequent net cash flow
const withCashFlow = results.filter((r) => Number.isFinite(r.testNetCashFlow));
const rCashFlow = pearson(withCashFlow.map((r) => r.scoreAtT), withCashFlow.map((r) => r.testNetCashFlow));

// Correlation: score-at-T vs subsequent win rate (only wallets with enough resolved test-period markets)
const withWinRate = results.filter((r) => r.testWinRate !== null);
const rWinRate = withWinRate.length >= 4
  ? pearson(withWinRate.map((r) => r.scoreAtT), withWinRate.map((r) => r.testWinRate))
  : null;

// Tier comparison: above vs below median score
const sortedByScore = [...results].sort((a, b) => a.scoreAtT - b.scoreAtT);
const medianScore = sortedByScore[Math.floor(sortedByScore.length / 2)].scoreAtT;
const above = results.filter((r) => r.scoreAtT >= medianScore);
const below = results.filter((r) => r.scoreAtT < medianScore);
const avg = (arr, key) => arr.reduce((a, r) => a + r[key], 0) / arr.length;

console.log(JSON.stringify({
  sampleSize: results.length,
  medianScore,
  pearsonCorrelation_scoreVsSubsequentCashFlow: Number(rCashFlow.toFixed(3)),
  pearsonCorrelation_scoreVsSubsequentWinRate: rWinRate === null ? null : Number(rWinRate.toFixed(3)),
  winRateSampleSize: withWinRate.length,
  aboveMedianScore: {
    n: above.length,
    avgScoreAtT: Math.round(avg(above, "scoreAtT")),
    avgSubsequentCashFlow: Math.round(avg(above, "testNetCashFlow")),
  },
  belowMedianScore: {
    n: below.length,
    avgScoreAtT: Math.round(avg(below, "scoreAtT")),
    avgSubsequentCashFlow: Math.round(avg(below, "testNetCashFlow")),
  },
  perWallet: results,
}, null, 1));
