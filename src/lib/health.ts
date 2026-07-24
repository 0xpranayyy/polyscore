import { db } from "./db";

const START_TIME = Date.now();

export async function checkPolymarket(): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 3000);
    const res = await fetch("https://data-api.polymarket.com/", {
      signal: ctrl.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

export async function checkDb(): Promise<boolean> {
  try {
    await db.$queryRawUnsafe("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

export async function getHealth() {
  const [dbOk, polymarketOk] = await Promise.all([checkDb(), checkPolymarket()]);
  const ok = dbOk && polymarketOk;
  return {
    ok,
    status: ok ? ("ok" as const) : ("degraded" as const),
    checks: { database: dbOk, polymarket: polymarketOk },
    uptimeSeconds: Math.round((Date.now() - START_TIME) / 1000),
    timestamp: new Date().toISOString(),
  };
}
