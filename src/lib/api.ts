import { NextResponse } from "next/server";
import { isAddress } from "./polymarket";
import { getWalletProfile } from "./profile";
import { checkRateLimit, logRequest, resolveCaller, type RateLimitResult } from "./ratelimit";
import type { WalletProfile } from "./types";

function setRateHeaders(res: NextResponse, rl: RateLimitResult) {
  res.headers.set("X-RateLimit-Limit", String(rl.limit));
  res.headers.set("X-RateLimit-Remaining", String(Math.max(0, rl.remaining)));
  res.headers.set("X-RateLimit-Reset", String(Math.ceil(rl.resetAt / 1000)));
}

/**
 * Wraps a route handler with rate limiting + request logging. Every API
 * route goes through this so /admin has a complete picture and callers get
 * consistent 429 behavior and X-RateLimit-* headers.
 */
export async function withApi(
  req: Request,
  path: string,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const start = Date.now();
  const caller = await resolveCaller(req);
  const rl = await checkRateLimit(caller);

  let res: NextResponse;
  if (!rl.allowed) {
    res = NextResponse.json(
      {
        error: "Rate limit exceeded",
        limit: rl.limit,
        detail: "Get a free API key at POST /api/v1/keys for a higher limit.",
      },
      { status: 429 }
    );
  } else {
    try {
      res = await handler();
    } catch (err) {
      res = NextResponse.json(
        { error: "Internal error", detail: String(err) },
        { status: 500 }
      );
    }
  }

  setRateHeaders(res, rl);
  logRequest({
    path,
    method: req.method,
    status: res.status,
    latencyMs: Date.now() - start,
    apiKeyId: caller.apiKeyId,
    identifier: caller.identifier,
  });
  return res;
}

/**
 * Wraps a v1 route handler for a legacy unversioned path (e.g. the original
 * `/api/wallet/[address]` before `/api/v1/wallet/[address]` existed).
 * Delegates to the real v1 handler so behavior never diverges, and tags the
 * response so callers know to migrate before the alias is ever removed.
 */
export function deprecatedAlias<Ctx>(
  v1Handler: (req: Request, ctx: Ctx) => Promise<NextResponse>,
  v1Path: string
) {
  return async (req: Request, ctx: Ctx): Promise<NextResponse> => {
    const res = await v1Handler(req, ctx);
    res.headers.set("X-API-Deprecated", "true");
    res.headers.set(
      "X-API-Deprecated-Message",
      `This unversioned path is a deprecated alias. Use ${v1Path} instead.`
    );
    return res;
  };
}

export async function walletResponse(
  req: Request,
  path: string,
  address: string,
  pick: (profile: WalletProfile) => unknown
) {
  return withApi(req, path, async () => {
    if (!isAddress(address)) {
      return NextResponse.json(
        { error: "Invalid wallet address", address },
        { status: 400 }
      );
    }
    try {
      const profile = await getWalletProfile(address);
      if (profile.dataPoints.activityEvents === 0) {
        return NextResponse.json(
          { error: "No Polymarket activity found for this wallet", address },
          { status: 404 }
        );
      }
      return NextResponse.json(pick(profile));
    } catch (err) {
      return NextResponse.json(
        { error: "Upstream data fetch failed", detail: String(err) },
        { status: 502 }
      );
    }
  });
}
