import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyAddress } from "@/components/CopyAddress";
import { PassportTabs } from "@/components/PassportTabs";
import { ScoreGauge } from "@/components/ScoreGauge";
import { StatTile } from "@/components/StatTile";
import {
  fmtPct,
  healthColor,
  riskColor,
  shortAddr,
} from "@/lib/format";
import { isAddress } from "@/lib/polymarket";
import { getWalletProfile } from "@/lib/profile";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ address: string }>;
}): Promise<Metadata> {
  const { address } = await params;
  return { title: `${shortAddr(address)} — Wallet Passport` };
}

export default async function WalletPassport({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  if (!isAddress(address)) notFound();

  const profile = await getWalletProfile(address.toLowerCase());
  if (profile.dataPoints.activityEvents === 0) {
    return (
      <div className="container-site flex flex-col items-center py-32 text-center">
        <p className="font-mono text-sm text-muted">No history</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          This wallet hasn&apos;t traded yet
        </h1>
        <p className="mt-4 max-w-md text-sm leading-7 text-ink-2">
          <span className="font-mono">{shortAddr(address)}</span> has no
          recorded Polymarket activity, so a PolyScore can&apos;t be computed.
        </p>
      </div>
    );
  }

  const { summary: s } = profile;

  return (
    <div className="container-site py-10 sm:py-14">
      {/* Header card */}
      <section className="card animate-rise relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-[0.15] blur-3xl"
          style={{ background: "var(--color-accent)" }}
        />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center">
          <div className="flex justify-center">
            <ScoreGauge score={s.score} grade={s.grade} size={190} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {s.userName ?? "Wallet Passport"}
              </h1>
              {s.traderDna.map((d) => (
                <span
                  key={d}
                  className="rounded-full border border-hairline px-2.5 py-0.5 text-xs text-ink-2"
                >
                  {d}
                </span>
              ))}
            </div>
            <CopyAddress address={s.address} />
            <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-2">
              {s.summary}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatTile
                label="Portfolio Health"
                value={s.portfolioHealth}
                accent={healthColor(s.portfolioHealth)}
              />
              <StatTile
                label="Risk Level"
                value={s.riskLevel}
                accent={riskColor(s.riskLevel)}
              />
              <StatTile
                label="Prediction Accuracy"
                value={fmtPct(s.predictionAccuracy, 0)}
                sub="resolved markets won"
              />
              <StatTile
                label="Max Drawdown"
                value={fmtPct(s.maxDrawdown)}
                sub="of peak deployed capital"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <PassportTabs profile={profile} />
      </div>

      <p className="mt-8 text-xs leading-5 text-muted">
        Computed {new Date(profile.computedAt).toUTCString()} from{" "}
        {profile.dataPoints.activityEvents.toLocaleString()} activity events
        {profile.dataPoints.truncated ? " (history truncated)" : ""} and{" "}
        {profile.dataPoints.positions.toLocaleString()} positions. Scores are
        informational only — not financial advice.
      </p>
    </div>
  );
}
