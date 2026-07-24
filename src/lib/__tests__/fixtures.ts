import type { PmActivity, PmPosition } from "../types";

const DAY = 86_400;
const NOW = 1_784_000_000; // fixed reference "now" (seconds) for deterministic tests

export function nowSec(): number {
  return NOW;
}

export function nowMs(): number {
  return NOW * 1000;
}

export function activity(overrides: Partial<PmActivity> = {}): PmActivity {
  return {
    proxyWallet: "0xwallet",
    timestamp: NOW - 30 * DAY,
    conditionId: "0xmarket-a",
    type: "TRADE",
    size: 100,
    usdcSize: 100,
    price: 0.5,
    side: "BUY",
    ...overrides,
  };
}

export function position(overrides: Partial<PmPosition> = {}): PmPosition {
  return {
    proxyWallet: "0xwallet",
    asset: "asset-1",
    conditionId: "0xmarket-a",
    size: 100,
    avgPrice: 0.5,
    initialValue: 50,
    currentValue: 50,
    cashPnl: 0,
    percentPnl: 0,
    totalBought: 50,
    realizedPnl: 0,
    percentRealizedPnl: 0,
    curPrice: 0.5,
    redeemable: false,
    title: "Will X happen?",
    slug: "will-x-happen",
    eventSlug: "x-event",
    outcome: "Yes",
    outcomeIndex: 0,
    endDate: new Date((NOW - DAY) * 1000).toISOString(),
    ...overrides,
  };
}
