import type { Metadata } from "next";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function percentile(sorted: number[], p: number): number | null {
  if (!sorted.length) return null;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

function Gate() {
  return (
    <div className="container-site flex flex-col items-center py-32 text-center">
      <p className="font-mono text-sm text-muted">401</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Admin access required
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-6 text-ink-2">
        Append <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">?token=&lt;ADMIN_TOKEN&gt;</code>{" "}
        to the URL. Set <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">ADMIN_TOKEN</code> in
        your environment first.
      </p>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken || token !== adminToken) {
    return <Gate />;
  }

  // `dynamic = "force-dynamic"` above means this page is never statically
  // cached — reading wall-clock time on every request is the intended
  // behavior for a live ops dashboard, not an accidental impurity.
  // eslint-disable-next-line react-hooks/purity
  const since24h = new Date(Date.now() - 86_400_000);
  // eslint-disable-next-line react-hooks/purity
  const sinceHour = new Date(Date.now() - 3_600_000);

  const [
    requests24h,
    requestsHour,
    errors24h,
    byPath,
    topIdentifiers,
    latencyRows,
    totalWallets,
    activeKeys,
    recentWallets,
  ] = await Promise.all([
    db.requestLog.count({ where: { createdAt: { gte: since24h } } }),
    db.requestLog.count({ where: { createdAt: { gte: sinceHour } } }),
    db.requestLog.count({ where: { createdAt: { gte: since24h }, status: { gte: 400 } } }),
    db.requestLog.groupBy({
      by: ["path"],
      where: { createdAt: { gte: since24h } },
      _count: { _all: true },
      orderBy: { _count: { path: "desc" } },
      take: 10,
    }),
    db.requestLog.groupBy({
      by: ["identifier"],
      where: { createdAt: { gte: since24h } },
      _count: { _all: true },
      orderBy: { _count: { identifier: "desc" } },
      take: 10,
    }),
    db.requestLog.findMany({
      where: { createdAt: { gte: since24h } },
      select: { latencyMs: true },
      take: 5000,
    }),
    db.walletScore.count(),
    db.apiKey.count({ where: { revokedAt: null } }),
    db.walletScore.findMany({ orderBy: { computedAt: "desc" }, take: 8 }),
  ]);

  const sortedLatency = latencyRows.map((r) => r.latencyMs).sort((a, b) => a - b);
  const p50 = percentile(sortedLatency, 50);
  const p95 = percentile(sortedLatency, 95);
  const errorRate = requests24h > 0 ? (errors24h / requests24h) * 100 : 0;

  return (
    <div className="container-site py-14">
      <p className="eyebrow">Internal</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Operations dashboard</h1>
      <p className="mt-2 text-sm text-muted">
        Live from the RequestLog / WalletScore / ApiKey tables — no external
        monitoring service wired up yet (see README).
      </p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Requests / 24h" value={requests24h.toLocaleString()} />
        <Stat label="Requests / hour" value={requestsHour.toLocaleString()} />
        <Stat
          label="Error rate / 24h"
          value={`${errorRate.toFixed(1)}%`}
          sub={`${errors24h.toLocaleString()} errors`}
        />
        <Stat label="p50 latency" value={p50 === null ? "—" : `${p50}ms`} />
        <Stat label="p95 latency" value={p95 === null ? "—" : `${p95}ms`} />
        <Stat label="Wallets scored" value={totalWallets.toLocaleString()} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-sm font-semibold">Top endpoints (24h)</h2>
          <ul className="mt-4 space-y-2.5">
            {byPath.map((row) => (
              <li key={row.path} className="flex items-center justify-between text-sm">
                <code className="truncate font-mono text-xs text-ink-2">{row.path}</code>
                <span className="tabular-nums text-muted">{row._count._all}</span>
              </li>
            ))}
            {byPath.length === 0 && <li className="text-sm text-muted">No traffic yet.</li>}
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-semibold">Top callers (24h)</h2>
          <ul className="mt-4 space-y-2.5">
            {topIdentifiers.map((row) => (
              <li key={row.identifier} className="flex items-center justify-between text-sm">
                <code className="truncate font-mono text-xs text-ink-2">{row.identifier}</code>
                <span className="tabular-nums text-muted">{row._count._all}</span>
              </li>
            ))}
            {topIdentifiers.length === 0 && <li className="text-sm text-muted">No traffic yet.</li>}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-sm font-semibold">Active API keys</h2>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{activeKeys}</p>
        </div>
        <div className="card p-6">
          <h2 className="text-sm font-semibold">Most recently scored wallets</h2>
          <ul className="mt-4 space-y-2">
            {recentWallets.map((w) => (
              <li key={w.address} className="flex items-center justify-between text-sm">
                <code className="truncate font-mono text-xs text-ink-2">{w.address}</code>
                <span className="tabular-nums text-muted">
                  {w.score} · {w.grade}
                </span>
              </li>
            ))}
            {recentWallets.length === 0 && <li className="text-sm text-muted">None yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
