import type { Metadata } from "next";
import Link from "next/link";
import { CompareForm } from "@/components/CompareForm";
import { ScoreGauge } from "@/components/ScoreGauge";
import { fmtPct, fmtUsd, fmtYears, shortAddr } from "@/lib/format";
import { isAddress } from "@/lib/polymarket";
import { getWalletProfile } from "@/lib/profile";
import type { WalletProfile } from "@/lib/types";

export const metadata: Metadata = {
  title: "Compare Wallets",
  description:
    "Put two Polymarket wallets head-to-head: score, grade, accuracy, drawdown, and risk.",
};

function Column({ profile, won }: { profile: WalletProfile; won: boolean }) {
  const s = profile.summary;
  const rows: Array<[string, string]> = [
    ["Prediction accuracy", fmtPct(s.predictionAccuracy, 0)],
    ["Lifetime PnL", fmtUsd(s.totalPnl)],
    ["ROI", fmtPct(s.roi)],
    ["Max drawdown", fmtPct(s.maxDrawdown)],
    ["Sharpe ratio", profile.metrics.sharpeRatio?.toFixed(2) ?? "—"],
    ["Markets traded", s.marketsTraded.toLocaleString()],
    ["Account age", fmtYears(s.yearsActive)],
    ["Portfolio health", s.portfolioHealth],
    ["Risk level", s.riskLevel],
  ];
  return (
    <div
      className={`card relative overflow-hidden p-6 ${
        won ? "!border-accent/40" : ""
      }`}
    >
      {won && (
        <span className="absolute right-4 top-4 rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-semibold text-accent">
          Higher score
        </span>
      )}
      <p className="text-sm font-semibold">
        {s.userName ?? shortAddr(s.address)}
      </p>
      <p className="mt-0.5 break-all font-mono text-xs text-muted">
        {s.address}
      </p>
      <div className="mt-4 flex justify-center">
        <ScoreGauge score={s.score} grade={s.grade} size={150} />
      </div>
      <dl className="mt-5 space-y-2.5">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4 border-b border-hairline/50 pb-2.5 text-sm last:border-b-0"
          >
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        href={`/${s.address}`}
        className="btn-ghost mt-5 w-full !py-2 !text-xs"
      >
        Full passport
      </Link>
    </div>
  );
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const { a, b } = await searchParams;
  const valid =
    a && b && isAddress(a) && isAddress(b) && a.toLowerCase() !== b.toLowerCase();

  let profiles: [WalletProfile, WalletProfile] | null = null;
  let fetchError = false;
  if (valid) {
    try {
      profiles = await Promise.all([
        getWalletProfile(a.toLowerCase()),
        getWalletProfile(b.toLowerCase()),
      ]);
    } catch {
      fetchError = true;
    }
  }

  return (
    <div className="container-site py-16 sm:py-20">
      <p className="eyebrow">Head to head</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        Compare two wallets
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-ink-2">
        Copy trading, OTC counterparties, fund allocation — see which trader
        actually has the record.
      </p>

      <div className="card mt-10 p-6 sm:p-8">
        <CompareForm initialA={a ?? ""} initialB={b ?? ""} />
      </div>

      {fetchError && (
        <div className="card mt-8 p-8 text-center text-sm text-muted">
          Could not fetch one of the wallets — check the addresses and try
          again.
        </div>
      )}

      {profiles && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Column
            profile={profiles[0]}
            won={profiles[0].summary.score > profiles[1].summary.score}
          />
          <Column
            profile={profiles[1]}
            won={profiles[1].summary.score > profiles[0].summary.score}
          />
        </div>
      )}
    </div>
  );
}
