import { describe, expect, it } from "vitest";
import { componentsToScore, computeStats, gradeFor } from "../scoring";
import { activity, nowMs, nowSec, position } from "./fixtures";

const DAY = 86_400;

describe("computeStats — drawdown accounting", () => {
  it("does not read ~100% drawdown for an unrealized paper loss on a held position", () => {
    // Bought $10k, still holding, currently worth $8k (20% underwater) — the
    // wallet never sold, so nothing was ever *realized*. Before the
    // average-cost-basis fix, this read as a near-total drawdown because the
    // engine measured cash flow, not equity.
    const events = [
      activity({ type: "TRADE", side: "BUY", usdcSize: 10_000, size: 20_000 }),
    ];
    const positions = [position({ currentValue: 8_000, curPrice: 0.4 })];

    const stats = computeStats(events, positions, 8_000, nowMs());

    expect(stats.maxDrawdown).toBeCloseTo(0.2, 5);
    expect(stats.maxDrawdown).toBeLessThan(0.5);
  });

  it("reads ~0% drawdown for a buy-and-hold position currently at a paper gain", () => {
    const events = [
      activity({ type: "TRADE", side: "BUY", usdcSize: 10_000, size: 20_000 }),
    ];
    const positions = [position({ currentValue: 12_000, curPrice: 0.6 })];

    const stats = computeStats(events, positions, 12_000, nowMs());

    expect(stats.maxDrawdown).toBe(0);
  });

  it("measures real drawdown when a position is actually sold at a loss", () => {
    const events = [
      activity({
        type: "TRADE",
        side: "BUY",
        usdcSize: 10_000,
        size: 20_000,
        timestamp: nowSec() - 10 * DAY,
      }),
      activity({
        type: "TRADE",
        side: "SELL",
        usdcSize: 4_000,
        size: 20_000,
        timestamp: nowSec() - 1 * DAY,
      }),
    ];

    const stats = computeStats(events, [], 0, nowMs());

    // Realized a $6,000 loss on $10,000 deployed.
    expect(stats.maxDrawdown).toBeCloseTo(0.6, 5);
  });
});

describe("computeStats — win/loss detection", () => {
  it("does not count a losing position flagged redeemable-for-$0 as a win", () => {
    // conditionId matches the "win-1" position so this BUY doesn't create an
    // extra unresolved market via the round-trip-profitability fallback.
    const events = [activity({ conditionId: "win-1" })];
    const positions = [
      // 1 real win: redeemable, priced near $1.
      position({ conditionId: "win-1", redeemable: true, curPrice: 1, currentValue: 100 }),
      // 4 losers that are *also* flagged redeemable, but paid out $0.
      position({ conditionId: "loss-1", redeemable: true, curPrice: 0, currentValue: 0 }),
      position({ conditionId: "loss-2", redeemable: true, curPrice: 0, currentValue: 0 }),
      position({ conditionId: "loss-3", redeemable: true, curPrice: 0, currentValue: 0 }),
      position({ conditionId: "loss-4", redeemable: true, curPrice: 0, currentValue: 0 }),
    ];

    const stats = computeStats(events, positions, 100, nowMs());

    expect(stats.wins).toBe(1);
    expect(stats.losses).toBe(4);
    expect(stats.winRate).toBeCloseTo(0.2, 5);
  });
});

describe("computeStats — window-truncated history", () => {
  it("treats a sell/redeem with no matching buy in the window as PnL-neutral", () => {
    // Simulates a wallet whose original BUY fell outside the 3,500-event
    // API window — only the exit is visible. Before the fix, this booked
    // the full sale proceeds as pure profit.
    const events = [
      activity({ type: "REDEEM", side: undefined, usdcSize: 5_000, size: 5_000 }),
    ];

    const stats = computeStats(events, [], 0, nowMs());

    expect(stats.totalPnl).toBe(0);
  });
});

describe("gradeFor", () => {
  it.each([
    [860, "AAA"],
    [859, "AA"],
    [810, "AA"],
    [809, "A"],
    [750, "A"],
    [749, "BBB"],
    [690, "BBB"],
    [689, "BB"],
    [630, "BB"],
    [629, "B"],
    [560, "B"],
    [559, "CCC"],
    [470, "CCC"],
    [469, "D"],
    [300, "D"],
  ] as const)("maps score %i to grade %s", (score, grade) => {
    expect(gradeFor(score)).toBe(grade);
  });
});

describe("componentsToScore", () => {
  it("stays within the 300-950 range for min and max component scores", () => {
    const zero = componentsToScore([{ key: "a", label: "A", weight: 1, score: 0, detail: "" }]);
    const max = componentsToScore([{ key: "a", label: "A", weight: 1, score: 100, detail: "" }]);
    expect(zero).toBe(300);
    expect(max).toBe(950);
  });
});
