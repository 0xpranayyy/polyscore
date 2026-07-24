import { db } from "./db";
import {
  fetchActivity,
  fetchFirstActivityTs,
  fetchPortfolioValue,
  fetchPositions,
  fetchTradedCount,
  fetchUserAggregate,
} from "./polymarket";
import { buildProfile } from "./scoring";
import type { TimelinePoint, WalletProfile } from "./types";

const CACHE_TTL_MS = 5 * 60 * 1000;

// Dedupe concurrent recomputes for the same wallet within this process —
// the durable cache handles cross-restart/cross-instance freshness, this
// just stops a burst of simultaneous requests from all hitting Polymarket.
const inflight = new Map<string, Promise<WalletProfile>>();

async function computeFreshProfile(key: string): Promise<WalletProfile> {
  const [{ events, truncated }, positions, value, agg, traded, history] =
    await Promise.all([
      fetchActivity(key),
      fetchPositions(key),
      fetchPortfolioValue(key),
      fetchUserAggregate(key),
      fetchTradedCount(key),
      db.scoreHistory.findMany({ where: { address: key } }),
    ]);
  // Only needed when the window is truncated; saves a request otherwise.
  const firstTs = truncated ? await fetchFirstActivityTs(key) : null;
  const raw = buildProfile(key, events, positions, value, truncated, firstTs, {
    pnl: agg?.pnl ?? null,
    vol: agg?.vol ?? null,
    traded,
  });

  const month = raw.computedAt.slice(0, 7); // "YYYY-MM"
  const durable = new Map(history.map((h) => [h.month, h.score]));
  durable.set(month, raw.summary.score); // this run's point, ahead of the DB write below

  const profile = { ...raw, timeline: mergeTimeline(raw.timeline, durable) };

  await db.$transaction([
    db.walletScore.upsert({
      where: { address: key },
      create: {
        address: key,
        score: profile.summary.score,
        grade: profile.summary.grade,
        profileJson: JSON.stringify(profile),
        computedAt: new Date(profile.computedAt),
      },
      update: {
        score: profile.summary.score,
        grade: profile.summary.grade,
        profileJson: JSON.stringify(profile),
        computedAt: new Date(profile.computedAt),
      },
    }),
    db.scoreHistory.upsert({
      where: { address_month: { address: key, month } },
      create: { address: key, month, score: profile.summary.score },
      update: { score: profile.summary.score },
    }),
  ]);

  return profile;
}

/**
 * Overlays real recorded scores (from previous visits to this wallet) onto
 * the reconstructed timeline — months we've actually observed get their
 * true recorded score instead of a value re-derived after the fact.
 */
function mergeTimeline(
  reconstructed: TimelinePoint[],
  durable: Map<string, number>
): TimelinePoint[] {
  if (durable.size === 0) return reconstructed;

  const merged: TimelinePoint[] = reconstructed.map((p) =>
    durable.has(p.month) ? { ...p, score: durable.get(p.month)! } : p
  );
  const covered = new Set(merged.map((p) => p.month));
  for (const [month, score] of durable) {
    if (covered.has(month)) continue;
    const d = new Date(`${month}-01T00:00:00Z`);
    merged.push({
      month,
      label: d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }),
      score,
    });
  }
  merged.sort((a, b) => (a.month < b.month ? -1 : a.month > b.month ? 1 : 0));
  return merged.slice(-12);
}

function recompute(key: string): Promise<WalletProfile> {
  const pending = inflight.get(key);
  if (pending) return pending;
  const job = computeFreshProfile(key).finally(() => inflight.delete(key));
  inflight.set(key, job);
  return job;
}

export async function getWalletProfile(address: string): Promise<WalletProfile> {
  const key = address.toLowerCase();
  const row = await db.walletScore.findUnique({ where: { address: key } });

  if (!row) {
    // Nothing durable yet — must block on a real computation.
    return recompute(key);
  }

  const age = Date.now() - row.computedAt.getTime();
  const stored = JSON.parse(row.profileJson) as WalletProfile;

  if (age < CACHE_TTL_MS) return stored;

  // Stale-while-revalidate: serve the last known-good profile immediately,
  // kick off a background refresh that the *next* request will see.
  void recompute(key);
  return stored;
}
