import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getHealth } from "@/lib/health";

export const metadata: Metadata = {
  title: "Status",
  description: "Live status of PolyScore's API, database, and upstream Polymarket connectivity.",
};
export const dynamic = "force-dynamic";

const HOUR = 3_600_000;
const DAY = 86_400_000;

type BucketState = "up" | "degraded" | "none";

function bucketize(
  rows: Array<{ status: number; createdAt: Date }>,
  bucketMs: number,
  count: number,
  now: number
): Array<{ start: Date; state: BucketState; total: number; errors: number }> {
  const buckets = Array.from({ length: count }, (_, i) => {
    const end = now - i * bucketMs;
    const start = end - bucketMs;
    return { start: new Date(start), end, total: 0, errors: 0 };
  }).reverse();

  for (const row of rows) {
    const t = row.createdAt.getTime();
    const idx = buckets.findIndex((b) => t >= b.start.getTime() && t < b.end);
    if (idx === -1) continue;
    buckets[idx].total++;
    if (row.status >= 500) buckets[idx].errors++;
  }

  return buckets.map((b) => ({
    start: b.start,
    total: b.total,
    errors: b.errors,
    state: b.total === 0 ? "none" : b.errors > 0 ? "degraded" : "up",
  }));
}

function BucketBar({
  buckets,
  labelFormat,
}: {
  buckets: Array<{ start: Date; state: BucketState; total: number; errors: number }>;
  labelFormat: (d: Date) => string;
}) {
  const color: Record<BucketState, string> = {
    up: "var(--color-good-text)",
    degraded: "var(--color-critical)",
    none: "var(--color-grid)",
  };
  return (
    <div className="flex gap-[3px]">
      {buckets.map((b, i) => (
        <div
          key={i}
          className="h-8 flex-1 rounded-sm"
          style={{ background: color[b.state] }}
          title={`${labelFormat(b.start)} — ${
            b.state === "none"
              ? "no traffic recorded"
              : b.state === "up"
                ? `${b.total} request${b.total === 1 ? "" : "s"}, no errors`
                : `${b.errors} of ${b.total} requests failed`
          }`}
        />
      ))}
    </div>
  );
}

export default async function StatusPage() {
  // `dynamic = "force-dynamic"` above means this page is never statically
  // cached — reading wall-clock time on every request is the intended
  // behavior for a live status page, not an accidental impurity.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const [health, rows] = await Promise.all([
    getHealth(),
    db.requestLog.findMany({
      where: { createdAt: { gte: new Date(now - 7 * DAY) } },
      select: { status: true, createdAt: true },
    }),
  ]);

  const hourly = bucketize(rows, HOUR, 24, now);
  const daily = bucketize(
    rows,
    DAY,
    7,
    now
  );

  const components: Array<{ name: string; ok: boolean; detail: string }> = [
    { name: "API", ok: health.ok, detail: health.ok ? "Responding normally" : "Degraded" },
    {
      name: "Database (Neon Postgres)",
      ok: health.checks.database,
      detail: health.checks.database ? "Connected" : "Unreachable",
    },
    {
      name: "Polymarket upstream",
      ok: health.checks.polymarket,
      detail: health.checks.polymarket ? "Reachable" : "Unreachable",
    },
  ];

  const totalRequests7d = rows.length;
  const errorRequests7d = rows.filter((r) => r.status >= 500).length;
  const upBuckets = daily.filter((b) => b.state !== "none");
  const healthyBuckets = upBuckets.filter((b) => b.state === "up");
  const trafficDerivedUptime =
    upBuckets.length > 0 ? (healthyBuckets.length / upBuckets.length) * 100 : null;

  return (
    <div className="container-site max-w-3xl py-16 sm:py-20">
      <p className="eyebrow">Status</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        System status
      </h1>

      <div
        className="card mt-8 flex items-center gap-3 p-5"
        style={{ borderColor: health.ok ? undefined : "var(--color-critical)" }}
      >
        <span
          className={health.ok ? "animate-pulse-ring" : ""}
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: 999,
            background: health.ok ? "var(--color-good-text)" : "var(--color-critical)",
          }}
        />
        <div>
          <p className="font-semibold">
            {health.ok ? "All systems operational" : "Degraded — see components below"}
          </p>
          <p className="text-xs text-muted">
            Checked live at page load · {new Date(health.timestamp).toUTCString()}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {components.map((c) => (
          <div key={c.name} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{c.name}</p>
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: c.ok ? "var(--color-good-text)" : "var(--color-critical)" }}
              />
            </div>
            <p className="mt-1 text-xs text-muted">{c.detail}</p>
          </div>
        ))}
      </div>

      <div className="card mt-8 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold">Last 24 hours</h2>
          <span className="text-xs text-muted">hourly, most recent on the right</span>
        </div>
        <div className="mt-4">
          <BucketBar
            buckets={hourly}
            labelFormat={(d) => d.toLocaleTimeString(undefined, { hour: "numeric" })}
          />
        </div>
      </div>

      <div className="card mt-4 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold">Last 7 days</h2>
          <span className="text-xs text-muted">daily</span>
        </div>
        <div className="mt-4">
          <BucketBar
            buckets={daily}
            labelFormat={(d) => d.toLocaleDateString(undefined, { weekday: "short" })}
          />
        </div>
        <p className="mt-4 text-xs text-muted">
          {trafficDerivedUptime === null
            ? "No traffic recorded in the last 7 days yet."
            : `${trafficDerivedUptime.toFixed(1)}% of periods with traffic had zero server errors (${errorRequests7d} of ${totalRequests7d} total requests failed).`}
        </p>
      </div>

      <div className="card mt-4 border-hairline p-5">
        <p className="text-xs leading-6 text-muted">
          <span className="font-medium text-ink-2">How to read this honestly: </span>
          the bars above are derived from real API traffic (via the same
          request log the admin dashboard uses) — a gray cell means no
          requests were made in that window, not that the service was down.
          This is not independent synthetic monitoring (a service pinging
          PolyScore on a fixed schedule regardless of real traffic), which
          isn&apos;t wired up yet. The banner and component checks above are
          live and accurate; the historical bars are a real but imperfect
          proxy until that&apos;s in place.
        </p>
      </div>
    </div>
  );
}
