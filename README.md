# PolyScore

> **Credit infrastructure for prediction markets.** PolyScore turns raw
> Polymarket trading behavior into a 300–950 reputation score, a risk grade,
> and a full wallet passport — the underwriting layer for lending, margin,
> insurance, copy trading, and institutional onboarding.

Every wallet on Polymarket is treated identically today: a four-year
profitable trader and a five-minute-old wallet have the same trust level.
PolyScore fixes that by computing a continuously updated financial identity
from public trading data. See [AGENTS.md](AGENTS.md) for the full product
vision and long-term roadmap.

## What's implemented

This repository is a working product, not a mockup — every piece below
actually runs:

- **Live data ingestion** from Polymarket's public data API (activity,
  positions, portfolio value, lifetime aggregates) — no keys needed.
- **Scoring engine**: 10 weighted components producing the 300–950 PolyScore
  and AAA–D risk grade, built on average-cost PnL accounting.
- **Durable persistence** (Prisma + Postgres, hosted on Neon): computed
  profiles and a real monthly score-history table survive restarts and
  deploys. Reads are stale-while-revalidate — a cached profile is served
  instantly while a background refresh runs, so nothing blocks on Polymarket
  at request time once a wallet has been scored once.
- **Integrity heuristics**: thin-track-record, new-wallet, single-market
  concentration, uniform-bet-size, and burst-trading signals, surfaced as
  `integrityFlags` + a `confidence` rating, with severe flags capping the
  displayed grade. Honestly scoped — see [Sybil resistance](#sybil-resistance-honest-status) below.
- **API versioning**: every data endpoint lives under `/api/v1/`; the
  original unversioned paths still work as permanent aliases (tagged with an
  `X-API-Deprecated` header) so nothing breaks — new integrations should
  call `/api/v1/` directly.
- **API keys + rate limiting**: `POST /api/v1/keys` issues a free key
  instantly; anonymous callers get 30 req/min by IP, keyed callers get 120
  req/min, enforced with an atomic per-60-second-bucket counter — an earlier
  count-then-check version let concurrent bursts overshoot the limit by
  ~13%; load testing caught it and confirmed the fix (exactly 30/30, zero
  overshoot) — plus `X-RateLimit-*` headers on every response.
- **Monitoring**: `GET /api/health` (DB + upstream connectivity) and a
  token-gated `/admin` dashboard reading live request logs — traffic,
  error rate, p50/p95 latency, top endpoints and callers, wallets scored.
- **Test suite**: Vitest unit tests pinned to the real bugs found while
  building this (buy-and-hold drawdown, redeemable-loser win detection,
  window-truncated PnL, integrity heuristics, grade boundaries).
- **Wallet Passport** dashboard at `/{address}` — score gauge, reputation
  timeline, tabbed Overview/Metrics/Portfolio/API views, Trader DNA.
- **Full site**: landing page, leaderboard, wallet compare, API docs, terms,
  privacy — not just an API demo.

```bash
npm install
cp .env.example .env           # fill in DATABASE_URL (a free Neon Postgres branch works)
npx prisma migrate dev         # applies the schema to your database
npm run dev                    # http://localhost:3000
npm test                       # scoring + integrity unit tests
```

Try it: open the home page and click any leaderboard trader, or paste a
wallet address.

## Scoring methodology

The PolyScore is `300 + 6.5 × Σ(componentScore × weight)` where each
component is scored 0–100:

| Component | Weight | What it measures |
|---|---|---|
| Prediction Accuracy | 20% | Resolved-market wins + profitable round-trips |
| Trading Consistency | 15% | Active months / months since first trade |
| Profitability | 15% | ROI and total PnL on deployed capital |
| Risk Management | 12% | Bankroll exposure, monthly return volatility |
| Position Management | 10% | Holding discipline, sizing regularity |
| Drawdown | 10% | Max decline of realized + marked equity |
| Diversification | 8% | Category count and volume concentration |
| Market Participation | 5% | Distinct markets traded |
| Wallet Age | 3% | Years since first activity |
| Liquidity Behavior | 2% | Active order flow vs pure buy-and-hold |

**Grades:** AAA ≥ 860 · AA ≥ 810 · A ≥ 750 · BBB ≥ 690 · BB ≥ 630 ·
B ≥ 560 · CCC ≥ 470 · D below. The API also returns `rawGrade` — the grade
before any integrity flag capped it — so callers can see both numbers.

### Implementation notes & honest limitations

- **History window.** The data API caps pagination at 3,500 activity events.
  For hyperactive wallets, behavioral metrics reflect the most recent window;
  headline PnL, volume, and markets-traded are corrected with authoritative
  lifetime aggregates (`/v1/leaderboard?user=`, `/traded?user=`), and wallet
  age uses the true first-activity timestamp.
- **Outcome detection.** Wins = redeems with actual payout plus unredeemed
  positions priced ≥ 0.5 (losing sides are also flagged "redeemable" on
  Polymarket, for $0); losses = positions priced to ~0; markets exited early
  count by round-trip profitability, so selling losers is not invisible.
  Position-derived outcomes are restricted to markets ending inside the
  observed activity window so wins and losses cover the same period.
- **PnL accounting.** Average-cost basis per market; exits of positions
  bought before the observed window are treated as neutral rather than
  booked as fake profit. Open positions are marked to market at computation
  time.
- **Timeline.** Real recorded scores (from previous times we've computed this
  wallet, one point per calendar month) take precedence over reconstruction;
  months never observed fall back to activity-derived reconstruction.

### Sybil resistance: honest status

Polymarket's public API exposes **no counterparty identity** — there is no
data source available to this project that proves two wallets are or aren't
the same entity. What ships is `src/lib/integrity.ts`: five narrow heuristics
(thin track record, wallet age, single-market concentration, uniform bet
sizing, burst trading) that flag when a score shouldn't be trusted at face
value, and cap the grade accordingly. **This is not wash-trade detection or
Sybil resistance** — it's an honesty layer on top of a score that can still
be gamed by a patient, diversified attacker. Real Sybil resistance would need
either off-chain identity (KYC, ENS/Farcaster reputation), an economic
mechanism (a bond required to register a wallet, slashed on proven abuse), or
counterparty-level data Polymarket doesn't expose publicly. Do not wire this
score to real lending until one of those exists.

### Does the score actually predict anything?

Unknown — and now honestly checked instead of just assumed. See
[research/BACKTEST.md](research/BACKTEST.md): a backtest of whether a
wallet's score at time T correlates with its actual performance after T.
Short answer: **not statistically significant either way at n=25.** The
methodology (and two real leakage bugs it caught and fixed) is documented
there — worth reading before treating the score as predictive of anything.

## REST API

| Endpoint | Returns |
|---|---|
| `GET /api/v1/wallet/{address}` | Score, grade, health, risk, integrity flags, summary, components |
| `GET /api/v1/wallet/{address}/reputation` | Score + component breakdown + integrity |
| `GET /api/v1/wallet/{address}/history` | Monthly reputation timeline (real + reconstructed) |
| `GET /api/v1/wallet/{address}/metrics` | Sharpe, Sortino, drawdown, streaks, 16 metrics |
| `GET /api/v1/wallet/{address}/risk` | Risk level, volatility, concentration, recovery |
| `GET /api/v1/wallet/{address}/portfolio` | Portfolio value, category exposure, open positions |
| `GET /api/v1/compare/{walletA}/{walletB}` | Both profiles + verdict |
| `GET /api/v1/leaderboard` | Top traders by lifetime PnL |
| `POST /api/v1/keys` | Issue a free API key (`{email, label?}` → `{apiKey}`, shown once) |
| `GET /api/health` | Liveness probe — DB + Polymarket connectivity, uptime |

Full reference, auth flow, and integrity-flag semantics: **[/docs](src/app/docs/page.tsx)**.

**Auth & rate limits:** anonymous = 30 req/min by IP; with an `x-api-key`
header from `POST /api/v1/keys` = 120 req/min. `X-RateLimit-*` response headers
on every request; `429` when exceeded.

Errors: `400` invalid input · `404` no trading history · `429` rate limited ·
`502` upstream data unavailable.

```bash
curl localhost:3000/api/v1/wallet/0x0a854897a06d4999e5b2dde5693609f1428ffe9d
```

## Admin dashboard

`GET /admin?token=<ADMIN_TOKEN>` — request volume, error rate, p50/p95
latency, top endpoints/callers, active API keys, recently scored wallets.
Reads directly from the `RequestLog`/`WalletScore`/`ApiKey` tables; no
external service required. Set `ADMIN_TOKEN` in `.env` (see
`.env.example`) — this is a single shared-secret gate, not a real auth
system; rotate it and don't reuse it elsewhere.

## Architecture

```
Polymarket data-api ──> src/lib/polymarket.ts   (client, pagination)
                          │
                          ▼
                        src/lib/scoring.ts      (PnL engine, metrics, score,
                          │                      grade, DNA, timeline)
                          ▼
                        src/lib/integrity.ts    (heuristic flags, grade cap)
                          │
                          ▼
                        src/lib/profile.ts      (stale-while-revalidate,
                          │                      durable timeline merge)
                          ▼
                        src/lib/db.ts  ───────>  prisma/schema.prisma
                          │                      (WalletScore, ScoreHistory,
                          │                       ApiKey, RequestLog)
              ┌───────────┴───────────┐
              ▼                       ▼
        src/lib/api.ts          src/app/[address]
        (rate limit + log)      (Wallet Passport UI)
              │
              ▼
        src/app/api/*  ·  src/app/admin  ·  /api/health
```

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Recharts ·
Prisma 7 (Postgres via `@prisma/adapter-pg`, hosted on Neon) · Vitest.

**Live:** [mypolyscore.xyz](https://mypolyscore.xyz) — deployed on Vercel, database on Neon Postgres.

## Going to production

What's here works today for real traffic at small-to-moderate scale. Beyond
that:

- **Database.** Neon's free tier scales down to zero between requests, which
  adds cold-start latency after idle periods. Upgrade the Neon plan (or move
  to a dedicated Postgres instance) once traffic is steady enough to matter.
- **Rate limiting at scale.** The current limiter counts `RequestLog` rows
  per identifier — correct on one instance, not correct across multiple
  instances without a shared store (Redis, or a Postgres-backed limiter with
  proper indexing). Fine for now; revisit before horizontally scaling.
- **Real monitoring.** `/admin` and `/api/health` are genuinely useful but
  homegrown. Wiring Sentry (error tracking) and a real metrics backend
  (Prometheus/Grafana, or a hosted equivalent) needs your accounts/DSNs —
  the code has no dependency that blocks adding them.
- **Sybil resistance.** See above — this is the actual blocker before any
  lending/margin integration touches real capital, not an engineering
  nice-to-have.
- **Protocol integrations.** The lending/margin/insurance use cases on the
  landing page are illustrative. Wiring a real integration means a partner
  protocol, smart contracts, and legal review — out of scope for this
  repository. See [GOING-LIVE.md](GOING-LIVE.md) for what entity formation
  and finding a real partner would actually involve.

## Next steps (per the spec roadmap)

- WebSocket live updates on new trades
- SDK packages, GraphQL API, score explanations (AI layer)
- Off-chain identity or staking for real Sybil resistance
