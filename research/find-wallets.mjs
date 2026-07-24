// Efficient funnel: cheap "is this wallet low-activity" check first (1 page
// fetch), then only for survivors, the true first-activity timestamp.
const DATA_API = "https://data-api.polymarket.com";

async function fetchLeaderboard(total) {
  // The endpoint hard-caps each page at 50 regardless of `limit`, so page
  // through with `offset` to gather a larger pool.
  const all = [];
  for (let offset = 0; offset < total; offset += 50) {
    const res = await fetch(`${DATA_API}/v1/leaderboard?window=all&limit=50&offset=${offset}`);
    const page = await res.json();
    all.push(...page);
    if (page.length < 50) break;
  }
  return all;
}

async function firstPageCount(addr) {
  const res = await fetch(`${DATA_API}/activity?user=${addr}&limit=500&offset=0`);
  const rows = await res.json();
  return rows.length;
}

async function firstActivityTs(addr) {
  try {
    const res = await fetch(`${DATA_API}/activity?user=${addr}&limit=1&sortDirection=ASC`);
    const rows = await res.json();
    return rows[0]?.timestamp ?? null;
  } catch {
    return null;
  }
}

async function mapConcurrent(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

const board = await fetchLeaderboard(600);
const now = Date.now() / 1000;
console.error(`Leaderboard pool: ${board.length} wallets\n`);

// Step 1: cheap first-page check, concurrency-limited.
let checked = 0;
const page1Results = await mapConcurrent(board, 8, async (entry) => {
  const c1 = await firstPageCount(entry.proxyWallet).catch(() => 500);
  checked++;
  if (checked % 100 === 0) console.error(`checked ${checked}/${board.length}`);
  return { address: entry.proxyWallet, userName: entry.userName, page1: c1 };
});
const candidates = page1Results.filter((c) => c.page1 < 500);
console.error(`\nStep 1 done: ${candidates.length} low-activity candidates out of ${board.length}\n`);

// Step 2: for candidates, get true first-activity ts and confirm total < 3500
// (should already be true since page1 < 500, but double-check the 2nd page is empty
// only when page1 was exactly... page1<500 already guarantees total<500<3500, skip step 2b)
const withAgeRaw = await mapConcurrent(candidates, 8, async (c) => {
  const ts = await firstActivityTs(c.address).catch(() => null);
  if (ts === null) return null;
  return { ...c, firstTs: ts, ageDays: Math.round((now - ts) / 86400) };
});
const withAge = withAgeRaw.filter(Boolean);

withAge.sort((a, b) => b.ageDays - a.ageDays);
const qualified = withAge.filter((w) => w.ageDays >= 60 && w.page1 >= 20);
console.error(`Step 2 done: ${qualified.length} wallets with >=60 days age and >=20 lifetime events\n`);
console.log(JSON.stringify(qualified.slice(0, 40), null, 1));
