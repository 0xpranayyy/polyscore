import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

const WINDOW_MS = 60_000;
const LIMITS = { anon: 30, free: 120, pro: 600 } as const;
type Tier = keyof typeof LIMITS;

export interface Caller {
  identifier: string; // rate-limit bucket key
  apiKeyId: string | null;
  tier: Tier;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number; // unix ms
}

export function hashApiKey(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function generateApiKey(): string {
  return `psk_live_${randomBytes(24).toString("hex")}`;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function resolveCaller(req: Request): Promise<Caller> {
  const headerKey = req.headers.get("x-api-key");
  if (headerKey) {
    const key = await db.apiKey.findUnique({
      where: { keyHash: hashApiKey(headerKey) },
    });
    if (key && !key.revokedAt) {
      // Fire-and-forget — don't let a lastUsedAt write slow the request.
      void db.apiKey
        .update({ where: { id: key.id }, data: { lastUsedAt: new Date() } })
        .catch(() => {});
      return {
        identifier: `key:${key.id}`,
        apiKeyId: key.id,
        tier: (key.tier as Tier) in LIMITS ? (key.tier as Tier) : "free",
      };
    }
  }
  return { identifier: `ip:${clientIp(req)}`, apiKeyId: null, tier: "anon" };
}

export async function checkRateLimit(caller: Caller): Promise<RateLimitResult> {
  const limit = LIMITS[caller.tier];
  const windowStartMs = Math.floor(Date.now() / WINDOW_MS) * WINDOW_MS;
  const windowStart = new Date(windowStartMs);

  // Atomic upsert (single INSERT ... ON CONFLICT DO UPDATE on Postgres) —
  // unlike counting RequestLog rows, concurrent requests can't all read the
  // same pre-increment count and all get waved through.
  const window = await db.rateLimitWindow.upsert({
    where: { identifier_windowStart: { identifier: caller.identifier, windowStart } },
    create: { identifier: caller.identifier, windowStart, count: 1 },
    update: { count: { increment: 1 } },
  });

  // 1-in-500 chance to sweep buckets old enough no request could still
  // reference them, so the table doesn't grow unbounded.
  if (Math.random() < 0.002) {
    void db.rateLimitWindow
      .deleteMany({ where: { windowStart: { lt: new Date(windowStartMs - 10 * WINDOW_MS) } } })
      .catch(() => {});
  }

  return {
    allowed: window.count <= limit,
    limit,
    remaining: Math.max(0, limit - window.count),
    resetAt: windowStartMs + WINDOW_MS,
  };
}

export function logRequest(entry: {
  path: string;
  method: string;
  status: number;
  latencyMs: number;
  apiKeyId: string | null;
  identifier: string;
}): void {
  // Never let logging block or fail the response.
  void db.requestLog.create({ data: entry }).catch(() => {});
  // Cheap, no-extra-infra pruning: 1-in-200 requests sweeps rows older than
  // 7 days (the /status page's window) so the table doesn't grow unbounded
  // without needing a cron job. RequestLog is pure observability now —
  // rate-limit enforcement uses the separate atomic RateLimitWindow table.
  if (Math.random() < 0.005) {
    void db.requestLog
      .deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 7 * 86_400_000) } } })
      .catch(() => {});
  }
}
