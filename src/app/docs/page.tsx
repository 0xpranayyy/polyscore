import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "API Documentation",
  description:
    "REST API reference for PolyScore: wallet reputation, history, metrics, risk, portfolio, and comparison endpoints.",
};

const ENDPOINTS: Array<{
  method: string;
  path: string;
  desc: string;
  fields: string;
}> = [
  {
    method: "GET",
    path: "/api/v1/wallet/{address}",
    desc: "Full wallet summary — the primary underwriting endpoint.",
    fields:
      "score, grade, rawGrade, confidence, integrityFlags[], riskLevel, portfolioHealth, traderDna, predictionAccuracy, maxDrawdown, totalPnl, roi, components[], summary",
  },
  {
    method: "GET",
    path: "/api/v1/wallet/{address}/reputation",
    desc: "Score plus the ten weighted component scores with explanations.",
    fields: "score, grade, rawGrade, confidence, integrityFlags[], traderDna, components[]",
  },
  {
    method: "GET",
    path: "/api/v1/wallet/{address}/history",
    desc: "Monthly reputation timeline for trend analysis. Months you've queried before are the real recorded score, not a re-derived estimate.",
    fields: "timeline[{month, label, score}]",
  },
  {
    method: "GET",
    path: "/api/v1/wallet/{address}/metrics",
    desc: "Advanced quantitative metrics.",
    fields:
      "sharpeRatio, sortinoRatio, volatility, winRate, profitConsistency, capitalEfficiency, avgHoldDays, tradeFrequency, positionConcentration, successStreak, recoveryScore, behavioralConsistency, convictionScore, executionQuality",
  },
  {
    method: "GET",
    path: "/api/v1/wallet/{address}/risk",
    desc: "Risk-focused view for margin and insurance systems.",
    fields:
      "riskLevel, portfolioHealth, confidence, integrityFlags[], maxDrawdown, volatility, positionConcentration, recoveryScore, riskComponents[]",
  },
  {
    method: "GET",
    path: "/api/v1/wallet/{address}/portfolio",
    desc: "Current holdings and market-category exposure.",
    fields:
      "portfolioValue, portfolioHealth, totalPnl, roi, categories[], openPositions[]",
  },
  {
    method: "GET",
    path: "/api/v1/compare/{walletA}/{walletB}",
    desc: "Two full profiles plus a verdict.",
    fields: "walletA{…}, walletB{…}, verdict",
  },
  {
    method: "GET",
    path: "/api/v1/leaderboard",
    desc: "Polymarket's top traders by lifetime PnL.",
    fields: "rank, address, userName, volume, pnl",
  },
  {
    method: "POST",
    path: "/api/v1/keys",
    desc: "Issue a free API key — no email verification, beta convenience only.",
    fields: `body: { "email": string, "label"?: string } → { apiKey, tier, limitPerMinute }`,
  },
  {
    method: "GET / DELETE",
    path: "/api/v1/keys/manage",
    desc: "View or revoke your own key. Send it as x-api-key — possession is the only proof of ownership.",
    fields: "label, email, tier, createdAt, lastUsedAt, revoked",
  },
  {
    method: "GET",
    path: "/api/health",
    desc: "Liveness/readiness probe for orchestrators — bypasses rate limiting.",
    fields: "status, checks{ database, polymarket }, uptimeSeconds",
  },
];

const WEIGHTS: Array<[string, string, string]> = [
  ["accuracy", "20%", "Resolved-market wins plus profitable round-trips, window-consistent"],
  ["consistency", "15%", "Active months over months since first trade"],
  ["profitability", "15%", "ROI and total PnL on deployed capital"],
  ["riskMgmt", "12%", "Bankroll exposure and monthly return volatility"],
  ["positionMgmt", "10%", "Holding-period discipline and sizing regularity"],
  ["drawdown", "10%", "Max decline of realized + marked equity vs peak capital"],
  ["diversification", "8%", "Category breadth and volume concentration (HHI)"],
  ["participation", "5%", "Distinct markets traded, log-scaled"],
  ["walletAge", "3%", "Years since first on-chain activity"],
  ["liquidity", "2%", "Active order flow vs pure buy-and-hold"],
];

const TIERS: Array<[string, string, string]> = [
  ["Anonymous", "30 req/min", "No key — bucketed by IP address"],
  ["Free (default key)", "120 req/min", "Issued instantly via POST /api/v1/keys"],
  ["Pro", "600 req/min", "Modeled in the schema; not yet purchasable"],
];

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 border-t border-hairline pt-12 text-2xl font-semibold tracking-tight"
    >
      {children}
    </h2>
  );
}

export default function DocsPage() {
  return (
    <div className="container-site grid gap-12 py-16 sm:py-20 lg:grid-cols-[220px_1fr]">
      {/* TOC */}
      <nav
        aria-label="On this page"
        className="top-24 hidden self-start lg:sticky lg:block"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">
          On this page
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {(
            [
              ["Getting started", "#start"],
              ["Versioning", "#versioning"],
              ["Authentication", "#auth"],
              ["Endpoints", "#endpoints"],
              ["Scoring methodology", "#methodology"],
              ["Integrity flags", "#integrity"],
              ["Errors", "#errors"],
              ["Rate limits & freshness", "#limits"],
              ["Data sources", "#data"],
            ] as const
          ).map(([label, href]) => (
            <li key={href}>
              <a href={href} className="text-ink-2 transition-colors hover:text-ink">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="min-w-0 max-w-3xl">
        <p className="eyebrow">Developers</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          API Documentation
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink-2">
          Everything on this site is available as JSON over REST. Anonymous
          requests work immediately at a low rate limit; a free API key
          raises that limit 4×.
        </p>

        <section id="start" className="mt-10 scroll-mt-24">
          <div className="card overflow-hidden">
            <div className="border-b border-hairline px-4 py-2.5 font-mono text-xs text-muted">
              Quick start
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-6 text-ink-2">
              {`curl https://mypolyscore.xyz/api/v1/wallet/0x0a854897a06d4999e5b2dde5693609f1428ffe9d

# Or from the dashboard: any passport page has an "API" tab with live links.`}
            </pre>
          </div>
        </section>

        <div className="mt-12" />
        <H2 id="versioning">Versioning</H2>
        <p className="mt-5 text-sm leading-7 text-ink-2">
          Every endpoint below lives under{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            /api/v1/
          </code>
          . The original unversioned paths (e.g.{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            /api/wallet/…
          </code>
          ) still work — they&apos;re permanent aliases that delegate to the
          same v1 handler — but return an{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            X-API-Deprecated
          </code>{" "}
          header. New integrations should call{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            /api/v1/
          </code>{" "}
          directly.{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            /api/health
          </code>{" "}
          is infrastructure, not part of the versioned data API, and is never
          versioned.
        </p>

        <div className="mt-12" />
        <H2 id="auth">Authentication</H2>
        <p className="mt-5 text-sm leading-7 text-ink-2">
          Requests without a key are rate-limited by IP address. Get a free
          key — no email verification, so treat it as a convenience
          identifier rather than a proof of identity — and send it as the{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            x-api-key
          </code>{" "}
          header. Manage or revoke a key any time at{" "}
          <Link href="/keys" className="text-accent hover:underline">
            /keys
          </Link>{" "}
          — pasting the raw key back is the only credential needed.
        </p>
        <div className="card mt-5 overflow-hidden">
          <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-6 text-ink-2">
            {`curl -X POST https://mypolyscore.xyz/api/v1/keys \\
  -H "Content-Type: application/json" \\
  -d '{"email":"you@example.com","label":"my-lending-bot"}'

# → { "apiKey": "psk_live_...", "tier": "free", "limitPerMinute": 120 }
# Shown once — store it. Then:

curl https://mypolyscore.xyz/api/v1/wallet/0x... -H "x-api-key: psk_live_..."`}
          </pre>
        </div>

        <div className="mt-12" />
        <H2 id="endpoints">Endpoints</H2>
        <div className="mt-6 space-y-4">
          {ENDPOINTS.map((e) => (
            <div key={e.path} className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-accent/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">
                  {e.method}
                </span>
                <code className="break-all font-mono text-[13px] text-ink">
                  {e.path}
                </code>
              </div>
              <p className="mt-2.5 text-sm leading-6 text-ink-2">{e.desc}</p>
              <p className="mt-2 break-all font-mono text-[11px] leading-5 text-muted">
                {e.fields}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12" />
        <H2 id="methodology">Scoring methodology</H2>
        <p className="mt-5 text-sm leading-7 text-ink-2">
          The PolyScore is{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            300 + 6.5 × Σ(componentScore × weight)
          </code>{" "}
          where each component is scored 0–100 from live Polymarket data. The
          engine uses average-cost position accounting: buying moves cash into
          basis, exits realize PnL against that basis, and open positions are
          marked to market. Drawdown, Sharpe, and Sortino are computed on the
          realized-equity curve.
        </p>
        <div className="card mt-6 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-hairline text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Component key</th>
                <th className="px-4 py-3 text-right font-medium">Weight</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">
                  Measures
                </th>
              </tr>
            </thead>
            <tbody>
              {WEIGHTS.map(([key, weight, desc]) => (
                <tr key={key} className="border-b border-hairline/50 last:border-b-0">
                  <td className="px-4 py-3 font-mono text-xs">{key}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{weight}</td>
                  <td className="hidden px-4 py-3 text-xs leading-5 text-muted sm:table-cell">
                    {desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 text-sm leading-7 text-muted">
          Grade thresholds: AAA ≥ 860 · AA ≥ 810 · A ≥ 750 · BBB ≥ 690 · BB ≥
          630 · B ≥ 560 · CCC ≥ 470 · D below. Thresholds are fixed and public
          so a grade means the same thing everywhere. The returned{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            grade
          </code>{" "}
          may be lower than{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            rawGrade
          </code>{" "}
          — see Integrity flags below.
        </p>

        <div className="mt-12" />
        <H2 id="integrity">Integrity flags</H2>
        <p className="mt-5 text-sm leading-7 text-ink-2">
          Polymarket&apos;s public API exposes no counterparty identity, so
          true wash-trade or Sybil detection between wallets one entity
          controls is not possible from this data source alone. What ships
          instead is a set of narrow, honest heuristics — thin track record,
          a wallet less than 30 days old, volume concentrated in one market
          with heavy trade count, suspiciously uniform bet sizes, and
          20+ trades inside a 10-second window. Each is a signal, not proof.
        </p>
        <p className="mt-4 text-sm leading-7 text-ink-2">
          Every wallet response includes{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            integrityFlags
          </code>{" "}
          (empty if none triggered),{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            confidence
          </code>{" "}
          (
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            high
          </code>
          /
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            medium
          </code>
          /
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            low
          </code>
          ), and{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            rawGrade
          </code>{" "}
          (the grade before any flag capped it). A severe flag caps the
          returned grade — e.g. a wallet can&apos;t show AAA on ten days of
          history no matter how the math works out. Anything gating real
          capital should read{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            confidence
          </code>{" "}
          and the flag list, not just the numeric score.
        </p>

        <div className="mt-12" />
        <H2 id="errors">Errors</H2>
        <div className="card mt-6 overflow-hidden">
          <table className="w-full text-sm">
            <tbody>
              {(
                [
                  ["400", "Invalid wallet address or request body"],
                  ["404", "No Polymarket trading history for this wallet"],
                  ["429", "Rate limit exceeded — see X-RateLimit-* response headers"],
                  ["502", "Upstream Polymarket data temporarily unavailable"],
                ] as const
              ).map(([code, desc]) => (
                <tr key={code} className="border-b border-hairline/50 last:border-b-0">
                  <td className="w-20 px-4 py-3 font-mono text-xs text-critical">
                    {code}
                  </td>
                  <td className="px-4 py-3 text-ink-2">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12" />
        <H2 id="limits">Rate limits &amp; freshness</H2>
        <p className="mt-5 text-sm leading-7 text-ink-2">
          Every response carries{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            X-RateLimit-Limit
          </code>
          ,{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            X-RateLimit-Remaining
          </code>
          , and{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs">
            X-RateLimit-Reset
          </code>{" "}
          headers on a rolling 60-second window.
        </p>
        <div className="card mt-5 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-hairline text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Tier</th>
                <th className="px-4 py-3 font-medium">Limit</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map(([tier, limit, note]) => (
                <tr key={tier} className="border-b border-hairline/50 last:border-b-0">
                  <td className="px-4 py-3">{tier}</td>
                  <td className="px-4 py-3 font-mono text-xs">{limit}</td>
                  <td className="hidden px-4 py-3 text-xs text-muted sm:table-cell">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 text-sm leading-7 text-ink-2">
          Wallet profiles persist in a database and are considered fresh for
          five minutes. A stale profile is still served instantly while a
          background refresh runs — you never block on Polymarket at request
          time once a wallet has been scored once. A first-ever scan of a
          large wallet can take up to ~20 seconds while history is indexed.
        </p>

        <div className="mt-12" />
        <H2 id="data">Data sources &amp; limitations</H2>
        <ul className="mt-5 space-y-3 text-sm leading-7 text-ink-2">
          <li>
            All inputs come from Polymarket&apos;s public data API: activity
            history, current positions, portfolio value, and lifetime
            aggregates.
          </li>
          <li>
            Activity history is capped upstream at 3,500 events. For
            hyperactive wallets, behavioral metrics reflect the most recent
            window while headline PnL, volume, and markets-traded use
            authoritative lifetime aggregates.
          </li>
          <li>
            Win/loss detection requires an actual payout — losing positions
            flagged &quot;redeemable&quot; for $0 are counted as losses, and
            outcomes are measured over consistent time windows.
          </li>
          <li>
            Sybil resistance is not solved — see{" "}
            <a href="#integrity" className="text-accent hover:underline">
              Integrity flags
            </a>{" "}
            above for what is and isn&apos;t detectable from public data
            alone.
          </li>
          <li>
            Scores are informational and{" "}
            <Link href="/terms" className="text-accent hover:underline">
              not financial advice
            </Link>
            .
          </li>
        </ul>
      </article>
    </div>
  );
}
