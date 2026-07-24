import type { PmActivity, PmLeaderboardEntry, PmPosition } from "./types";

const DATA_API = "https://data-api.polymarket.com";

const PAGE_SIZE = 500;
// The data-api rejects offsets beyond 3000, so 3500 records is the hard ceiling
// per endpoint; it also keeps whale wallets from stalling a request.
const MAX_OFFSET = 3000;
export const MAX_ACTIVITY_EVENTS = MAX_OFFSET + PAGE_SIZE;
const MAX_POSITIONS = 1500;

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { accept: "application/json" },
    // Next.js fetch cache: revalidate upstream data every 5 minutes
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    throw new Error(`Polymarket API ${res.status} for ${url}`);
  }
  return (await res.json()) as T;
}

export async function fetchActivity(
  address: string
): Promise<{ events: PmActivity[]; truncated: boolean }> {
  const events: PmActivity[] = [];
  let offset = 0;
  while (offset <= MAX_OFFSET) {
    const page = await getJson<PmActivity[]>(
      `${DATA_API}/activity?user=${address}&limit=${PAGE_SIZE}&offset=${offset}`
    );
    events.push(...page);
    if (page.length < PAGE_SIZE) return { events, truncated: false };
    offset += PAGE_SIZE;
  }
  return { events, truncated: true };
}

export async function fetchPositions(address: string): Promise<PmPosition[]> {
  const positions: PmPosition[] = [];
  let offset = 0;
  while (positions.length < MAX_POSITIONS && offset <= MAX_OFFSET) {
    const page = await getJson<PmPosition[]>(
      `${DATA_API}/positions?user=${address}&limit=${PAGE_SIZE}&offset=${offset}&sortBy=CURRENT`
    );
    positions.push(...page);
    if (page.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }
  return positions;
}

/** True first-ever activity timestamp (survives history truncation). */
export async function fetchFirstActivityTs(
  address: string
): Promise<number | null> {
  const rows = await getJson<PmActivity[]>(
    `${DATA_API}/activity?user=${address}&limit=1&sortDirection=ASC`
  );
  return rows[0]?.timestamp ?? null;
}

export async function fetchPortfolioValue(address: string): Promise<number> {
  const rows = await getJson<Array<{ user: string; value: number }>>(
    `${DATA_API}/value?user=${address}`
  );
  return rows[0]?.value ?? 0;
}

export async function fetchLeaderboard(
  limit = 20
): Promise<PmLeaderboardEntry[]> {
  return getJson<PmLeaderboardEntry[]>(
    `${DATA_API}/v1/leaderboard?window=all&limit=${limit}`
  );
}

/** Authoritative lifetime PnL and volume for a single user (null if unranked/unknown). */
export async function fetchUserAggregate(
  address: string
): Promise<{ pnl: number; vol: number } | null> {
  try {
    const rows = await getJson<PmLeaderboardEntry[]>(
      `${DATA_API}/v1/leaderboard?window=all&user=${address}`
    );
    const row = rows.find(
      (r) => r.proxyWallet.toLowerCase() === address.toLowerCase()
    );
    return row ? { pnl: row.pnl, vol: row.vol } : null;
  } catch {
    return null;
  }
}

/** Lifetime count of distinct markets traded. */
export async function fetchTradedCount(address: string): Promise<number | null> {
  try {
    const row = await getJson<{ traded: number }>(
      `${DATA_API}/traded?user=${address}`
    );
    return typeof row.traded === "number" ? row.traded : null;
  } catch {
    return null;
  }
}

export function isAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}
