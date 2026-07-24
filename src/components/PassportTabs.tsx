"use client";

import { useEffect, useRef, useState } from "react";
import { CategoryBars } from "./CategoryBars";
import { ComponentBars } from "./ComponentBars";
import { PositionsTable } from "./PositionsTable";
import { StatTile } from "./StatTile";
import { TimelineChart } from "./TimelineChart";
import { fmtNum, fmtPct, fmtUsd, fmtYears } from "@/lib/format";
import type { WalletProfile } from "@/lib/types";

const TABS = ["Overview", "Metrics", "Portfolio", "API"] as const;
type Tab = (typeof TABS)[number];

const METRIC_DESCRIPTIONS: Array<[string, (p: WalletProfile) => string, string]> = [
  ["Sharpe Ratio", (p) => fmtNum(p.metrics.sharpeRatio), "Annualized risk-adjusted return on monthly realized PnL"],
  ["Sortino Ratio", (p) => fmtNum(p.metrics.sortinoRatio), "Return per unit of downside volatility"],
  ["Monthly Volatility", (p) => fmtPct(p.metrics.volatility), "Standard deviation of monthly returns"],
  ["Win Rate", (p) => fmtPct(p.metrics.winRate, 0), "Share of resolved markets won"],
  ["Profit Consistency", (p) => fmtPct(p.metrics.profitConsistency, 0), "Share of months with positive realized PnL"],
  ["Capital Efficiency", (p) => fmtPct(p.metrics.capitalEfficiency), "Total PnL relative to peak deployed capital"],
  ["Avg Hold Time", (p) => (p.metrics.avgHoldDays === null ? "—" : `${p.metrics.avgHoldDays.toFixed(1)}d`), "Mean days from first entry to final exit"],
  ["Trade Frequency", (p) => `${p.metrics.tradeFrequency.toLocaleString()}/mo`, "Trades per active month"],
  ["Concentration (HHI)", (p) => fmtNum(p.metrics.positionConcentration), "Herfindahl index of open exposure (1 = single position)"],
  ["Market Diversity", (p) => String(p.metrics.marketDiversity), "Categories with meaningful traded volume"],
  ["Best Win Streak", (p) => String(p.metrics.successStreak), "Longest run of consecutive resolved wins"],
  ["Current Streak", (p) => String(p.metrics.currentStreak), "Consecutive wins ending at the latest resolution"],
  ["Recovery Score", (p) => fmtPct(p.metrics.recoveryScore, 0), "How fully the worst drawdown was recovered"],
  ["Behavioral Consistency", (p) => fmtPct(p.metrics.behavioralConsistency, 0), "Regularity of position sizing"],
  ["Conviction", (p) => fmtPct(p.metrics.convictionScore, 0), "Average entry distance from 50/50 pricing"],
  ["Execution Quality", (p) => fmtPct(p.metrics.executionQuality, 0), "Cheapness of entries on eventual winners"],
];

export function PassportTabs({ profile }: { profile: WalletProfile }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const s = profile.summary;

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const active = bar.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!active) return;
    setIndicator({ left: active.offsetLeft, width: active.offsetWidth });
  }, [tab]);

  const endpoints = [
    ["Summary", `/api/v1/wallet/${s.address}`],
    ["Reputation", `/api/v1/wallet/${s.address}/reputation`],
    ["History", `/api/v1/wallet/${s.address}/history`],
    ["Metrics", `/api/v1/wallet/${s.address}/metrics`],
    ["Risk", `/api/v1/wallet/${s.address}/risk`],
    ["Portfolio", `/api/v1/wallet/${s.address}/portfolio`],
  ] as const;

  return (
    <div>
      {/* Tab bar */}
      <div
        ref={barRef}
        role="tablist"
        aria-label="Passport sections"
        className="relative flex gap-1 overflow-x-auto rounded-full border border-hairline bg-surface p-1"
      >
        {indicator && (
          <div
            aria-hidden="true"
            className="absolute top-1 h-[calc(100%-8px)] rounded-full bg-surface-3 transition-[left,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ left: indicator.left, width: indicator.width }}
          />
        )}
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`tap-scale relative z-10 shrink-0 rounded-full px-4 py-1.5 text-sm transition-colors duration-200 ${
              tab === t ? "font-medium text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "Overview" && (
        <div key="overview" className="animate-in-fade mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <StatTile
              label="Lifetime PnL"
              value={fmtUsd(s.totalPnl)}
              accent={s.totalPnl >= 0 ? "var(--color-good-text)" : "var(--color-critical)"}
            />
            <StatTile label="ROI" value={fmtPct(s.roi)} />
            <StatTile label="Volume Traded" value={fmtUsd(s.totalVolume)} />
            <StatTile label="Markets Traded" value={s.marketsTraded.toLocaleString()} />
            <StatTile label="Account Age" value={fmtYears(s.yearsActive)} />
            <StatTile label="Portfolio Value" value={fmtUsd(s.portfolioValue)} />
          </div>
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="card p-6 lg:col-span-3">
              <h2 className="text-sm font-semibold">Reputation timeline</h2>
              <p className="mb-4 mt-1 text-xs text-muted">
                PolyScore recomputed from activity up to each month end
              </p>
              <TimelineChart timeline={profile.timeline} />
            </div>
            <div className="card p-6 lg:col-span-2">
              <h2 className="text-sm font-semibold">Score breakdown</h2>
              <p className="mb-4 mt-1 text-xs text-muted">
                10 weighted components, each scored 0–100
              </p>
              <ComponentBars components={profile.components} />
            </div>
          </div>
        </div>
      )}

      {/* Metrics */}
      {tab === "Metrics" && (
        <div
          key="metrics"
          className="animate-in-fade mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {METRIC_DESCRIPTIONS.map(([label, get, desc], i) => (
            <div
              key={label}
              className="card card-hover p-5"
              style={{
                animation: `in-fade 0.45s cubic-bezier(0.16,1,0.3,1) both`,
                animationDelay: `${i * 25}ms`,
              }}
            >
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight">
                {get(profile)}
              </p>
              <p className="mt-2 text-[11px] leading-4 text-muted">{desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* Portfolio */}
      {tab === "Portfolio" && (
        <div key="portfolio" className="animate-in-fade mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="card p-6 lg:col-span-2">
              <h2 className="text-sm font-semibold">Market specialization</h2>
              <p className="mb-4 mt-1 text-xs text-muted">
                share of traded volume
              </p>
              <CategoryBars categories={profile.categories} />
            </div>
            <div className="card p-6 lg:col-span-3">
              <div className="grid grid-cols-2 gap-4">
                <StatTile label="Portfolio Value" value={fmtUsd(s.portfolioValue)} />
                <StatTile label="Portfolio Health" value={s.portfolioHealth} />
                <StatTile
                  label="Concentration (HHI)"
                  value={fmtNum(profile.metrics.positionConcentration)}
                />
                <StatTile label="Risk Level" value={s.riskLevel} />
              </div>
            </div>
          </div>
          <div className="card p-6">
            <h2 className="mb-4 text-sm font-semibold">
              Largest open positions
            </h2>
            <PositionsTable positions={profile.openPositions} />
          </div>
        </div>
      )}

      {/* API */}
      {tab === "API" && (
        <div key="api" className="animate-in-fade mt-6 space-y-4">
          <div className="card overflow-hidden">
            <div className="border-b border-hairline px-4 py-2.5 font-mono text-xs text-muted">
              This wallet, as JSON
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-6 text-ink-2">
              {`curl ${typeof window !== "undefined" ? window.location.origin : ""}/api/v1/wallet/${s.address}`}
            </pre>
          </div>
          <div className="card overflow-hidden">
            {endpoints.map(([label, path]) => (
              <a
                key={path}
                href={path}
                target="_blank"
                rel="noreferrer"
                className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline/50 px-5 py-3.5 transition-colors last:border-b-0 hover:bg-surface-2/50"
              >
                <span className="text-sm">{label}</span>
                <code className="break-all font-mono text-xs text-accent">
                  GET {path}
                </code>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
