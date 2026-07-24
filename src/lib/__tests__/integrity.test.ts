import { describe, expect, it } from "vitest";
import { capGrade, computeIntegrity } from "../integrity";
import type { WalletStats } from "../scoring";
import { activity } from "./fixtures";

function baseStats(overrides: Partial<WalletStats> = {}): WalletStats {
  return {
    trades: [],
    firstTs: 1_784_000_000 - 400 * 86_400,
    lastTs: 1_784_000_000,
    yearsActive: 400 / 365.25, // well past the "new wallet" window by default
    activeMonths: 6,
    monthsSpan: 6,
    tradesPerMonth: 10,
    marketsTraded: 20,
    totalVolume: 10_000,
    cashIn: 10_000,
    cashOut: 5_000,
    totalPnl: 500,
    roi: 0.05,
    maxDrawdown: 0.1,
    recoveryScore: 1,
    monthlyReturns: [0.01, 0.02, -0.01],
    profitableMonthShare: 0.6,
    sharpe: 1,
    sortino: 1,
    volatility: 0.1,
    wins: 6,
    losses: 4,
    winRate: 0.6,
    avgHoldDays: 5,
    avgBuyPrice: 0.5,
    conviction: 0.3,
    sizingConsistency: 0.7,
    concentration: 0.2,
    exposureShare: 0.3,
    categories: [],
    peakDeployed: 10_000,
    capitalEfficiency: 0.1,
    successStreak: 3,
    currentStreak: 1,
    executionQuality: 0.5,
    liquidityScore: 0.3,
    portfolioValue: 5_000,
    ...overrides,
  };
}

describe("capGrade", () => {
  it("lowers a grade above the cap", () => {
    expect(capGrade("AAA", "BBB")).toBe("BBB");
  });
  it("leaves a grade already at or below the cap untouched", () => {
    expect(capGrade("B", "BBB")).toBe("B");
    expect(capGrade("BBB", "BBB")).toBe("BBB");
  });
});

describe("computeIntegrity — wallet age", () => {
  it("severely caps a wallet less than 10 days old", () => {
    const { flags, gradeCap } = computeIntegrity(baseStats({ yearsActive: 5 / 365.25 }));
    expect(flags.some((f) => f.key === "insufficientHistory" && f.severity === "severe")).toBe(true);
    expect(gradeCap).toBe("BB");
  });

  it("cautions but doesn't severely flag a 20-day-old wallet", () => {
    const { flags, gradeCap } = computeIntegrity(baseStats({ yearsActive: 20 / 365.25 }));
    expect(flags.some((f) => f.key === "insufficientHistory" && f.severity === "caution")).toBe(true);
    expect(gradeCap).toBe("BBB");
  });

  it("does not flag a wallet older than 30 days for age alone", () => {
    const { flags } = computeIntegrity(baseStats({ yearsActive: 60 / 365.25 }));
    expect(flags.some((f) => f.key === "insufficientHistory")).toBe(false);
  });
});

describe("computeIntegrity — thin track record", () => {
  it("flags fewer than 5 resolved markets", () => {
    const { flags, gradeCap } = computeIntegrity(baseStats({ wins: 2, losses: 1 }));
    expect(flags.some((f) => f.key === "thinTrackRecord")).toBe(true);
    expect(gradeCap).toBe("A");
  });

  it("does not flag 5 or more resolved markets", () => {
    const { flags } = computeIntegrity(baseStats({ wins: 3, losses: 2 }));
    expect(flags.some((f) => f.key === "thinTrackRecord")).toBe(false);
  });
});

describe("computeIntegrity — narrow concentration", () => {
  it("flags heavy volume concentrated in a single market with many trades", () => {
    const trades = Array.from({ length: 40 }, (_, i) =>
      activity({ conditionId: "0xmarket-a", usdcSize: 100, timestamp: 1_784_000_000 - i * 3600 })
    );
    const { flags, gradeCap } = computeIntegrity(
      baseStats({ trades, totalVolume: 4_000 })
    );
    expect(flags.some((f) => f.key === "narrowConcentration")).toBe(true);
    expect(gradeCap).toBe("BBB");
  });

  it("does not flag volume spread across many markets", () => {
    const trades = Array.from({ length: 40 }, (_, i) =>
      activity({
        conditionId: `0xmarket-${i % 20}`,
        usdcSize: 100,
        timestamp: 1_784_000_000 - i * 3600,
      })
    );
    const { flags } = computeIntegrity(baseStats({ trades, totalVolume: 4_000 }));
    expect(flags.some((f) => f.key === "narrowConcentration")).toBe(false);
  });
});

describe("computeIntegrity — burst trading", () => {
  it("flags 20+ trades inside a 10-second window as automated", () => {
    // All 25 timestamps land within a 9-second span (i % 10), so the whole
    // batch falls inside one 10-second sliding window.
    const trades = Array.from({ length: 25 }, (_, i) =>
      activity({ timestamp: 1_784_000_000 + (i % 10), conditionId: `0xmarket-${i}` })
    );
    const { flags, gradeCap } = computeIntegrity(baseStats({ trades }));
    expect(flags.some((f) => f.key === "burstTrading" && f.severity === "severe")).toBe(true);
    expect(gradeCap).toBe("BB");
  });

  it("does not flag trades spread naturally over time", () => {
    const trades = Array.from({ length: 25 }, (_, i) =>
      activity({ timestamp: 1_784_000_000 + i * 3600, conditionId: `0xmarket-${i}` })
    );
    const { flags } = computeIntegrity(baseStats({ trades }));
    expect(flags.some((f) => f.key === "burstTrading")).toBe(false);
  });
});

describe("computeIntegrity — a clean, established wallet", () => {
  it("produces no flags and no grade cap", () => {
    const trades = Array.from({ length: 40 }, (_, i) =>
      activity({
        conditionId: `0xmarket-${i % 15}`,
        usdcSize: 73 + i, // deliberately non-round
        timestamp: 1_784_000_000 - i * 7200,
      })
    );
    const { flags, gradeCap } = computeIntegrity(baseStats({ trades, totalVolume: 4_000 }));
    expect(flags).toEqual([]);
    expect(gradeCap).toBeNull();
  });
});
