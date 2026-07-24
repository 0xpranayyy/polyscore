import Link from "next/link";
import { CountUp } from "@/components/CountUp";
import { DashboardShot } from "@/components/graphics/DashboardShot";
import { GradeLadder } from "@/components/graphics/GradeLadder";
import { LendingMock } from "@/components/graphics/LendingMock";
import { PassportCard } from "@/components/graphics/PassportCard";
import { PhoneShot } from "@/components/graphics/PhoneShot";
import { Terminal } from "@/components/graphics/Terminal";
import { Reveal } from "@/components/Reveal";
import { SearchBox } from "@/components/SearchBox";
import { fmtUsd, shortAddr } from "@/lib/format";
import { fetchLeaderboard } from "@/lib/polymarket";

export const revalidate = 300;

const STATS: Array<{ node: React.ReactNode; label: string }> = [
  {
    node: (
      <>
        <CountUp value={300} />–<CountUp value={950} />
      </>
    ),
    label: "score range, one number per wallet",
  },
  { node: <CountUp value={10} />, label: "weighted behavioral factors" },
  {
    node: (
      <>
        <CountUp value={16} />+
      </>
    ),
    label: "risk metrics on every passport",
  },
  { node: <>&lt; 5 min</>, label: "data freshness, straight from Polymarket" },
];

const WEIGHTS: Array<[string, number]> = [
  ["Prediction Accuracy", 20],
  ["Trading Consistency", 15],
  ["Profitability", 15],
  ["Risk Management", 12],
  ["Position Management", 10],
  ["Drawdown", 10],
  ["Diversification", 8],
  ["Market Participation", 5],
  ["Wallet Age", 3],
  ["Liquidity Behavior", 2],
];

const USE_CASES: Array<[string, string]> = [
  ["Undercollateralized lending", "Underwrite borrowers on reputation instead of demanding 200% collateral."],
  ["Dynamic margin", "Higher scores unlock higher leverage with lower liquidation risk."],
  ["Copy trading", "Filter traders by score, consistency, and drawdown — not follower counts."],
  ["Insurance pricing", "Premiums that respond to measured risk behavior, not flat rates."],
  ["Institutional onboarding", "Evaluate a trader's full history in one API call before allocating capital."],
  ["AI agent risk limits", "Give autonomous traders machine-readable counterparty trust."],
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

export default async function Home() {
  const leaders = await fetchLeaderboard(5).catch(() => []);

  return (
    <>
      {/* ================= Hero ================= */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[-360px] mx-auto h-[640px] max-w-5xl rounded-full opacity-[0.15] blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, var(--color-accent), transparent)",
          }}
        />
        <div className="container-site flex flex-col items-center pt-20 text-center sm:pt-28">
          <p className="animate-rise rounded-full border border-hairline bg-surface/60 px-4 py-1.5 text-xs text-ink-2">
            The credit layer for prediction markets
          </p>
          <h1 className="animate-rise mt-6 max-w-3xl text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl [animation-delay:60ms]">
            Every wallet has a history.
            <br />
            <span className="text-gradient">Now it has a credit score.</span>
          </h1>
          <p className="animate-rise mt-6 max-w-xl text-base leading-7 text-ink-2 [animation-delay:120ms]">
            PolyScore turns raw Polymarket trading behavior into a portable
            financial identity — a 300–950 score, an AAA–D grade, and a full
            wallet passport anyone can underwrite against.
          </p>
          <div
            id="score"
            className="animate-rise mt-9 flex w-full max-w-xl scroll-mt-28 justify-center [animation-delay:180ms]"
          >
            <SearchBox large />
          </div>
          <p className="animate-rise mt-4 text-xs text-muted [animation-delay:220ms]">
            Free while in beta · No signup · Works with any Polymarket address
          </p>
        </div>

        {/* Product shot with floating passport card */}
        <Reveal delay={220} className="container-site relative mt-16 pb-24 sm:mt-20">
          <div className="glow-accent group relative mx-auto max-w-4xl">
            <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1">
              <DashboardShot />
            </div>
            <div className="animate-float pointer-events-none absolute -bottom-10 -right-4 hidden w-[300px] md:block lg:-right-16">
              <PassportCard />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= Stats band ================= */}
      <section className="border-y border-hairline bg-surface/40">
        <div className="container-site grid grid-cols-2 gap-x-8 gap-y-10 py-14 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 70} className="text-center">
              <p className="text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">
                {stat.node}
              </p>
              <p className="mx-auto mt-2 max-w-[180px] text-xs leading-5 text-muted">
                {stat.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= Identity / Passport ================= */}
      <section id="passport" className="container-site scroll-mt-24 py-28">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Financial identity</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
              A reputation passport for every address
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-ink-2">
              Years of trading condensed into one shareable profile: PnL, ROI,
              prediction accuracy, drawdown, portfolio health, and behavioral
              DNA — live at{" "}
              <span className="font-mono text-sm text-ink">
                mypolyscore.xyz/0x…
              </span>
            </p>
            <ul className="mt-8 space-y-4">
              {(
                [
                  ["Public by design", "Anyone can verify a passport — no login, no permission."],
                  ["Updated continuously", "Every trade and market resolution moves the score."],
                  ["Explainable", "All ten factor scores ship with every response."],
                ] as const
              ).map(([title, body]) => (
                <li key={title} className="flex gap-3.5">
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-accent">
                    <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M6.5 10.2l2.3 2.3 4.7-4.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="text-sm leading-6 text-ink-2">
                    <span className="font-medium text-ink">{title}.</span>{" "}
                    {body}
                  </p>
                </li>
              ))}
            </ul>
            <Link href="/leaderboard" className="btn-ghost group mt-9">
              Browse live passports
              <span className="arrow-nudge" aria-hidden="true">→</span>
            </Link>
          </Reveal>
          <Reveal delay={140} className="flex justify-center lg:justify-end">
            <div className="glow-accent transition-transform duration-500 hover:-translate-y-1.5">
              <PhoneShot />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= Rating ================= */}
      <section className="border-y border-hairline bg-surface/40">
        <div className="container-site grid items-center gap-16 py-28 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <GradeLadder />
          </Reveal>
          <Reveal delay={120} className="order-1 lg:order-2">
            <Eyebrow>Risk grade</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
              A credit rating machines can act on
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-ink-2">
              Eight grades from AAA to D translate a wallet&apos;s full trading
              record into the language lenders, DAOs, market makers, and
              insurance protocols already speak.
            </p>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              Grade thresholds are fixed and public, so a AAA on one protocol
              means exactly the same thing on every other.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ================= Underwriting ================= */}
      <section className="container-site py-28">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Underwriting</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
              Reputation is collateral
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-ink-2">
              Overcollateralization is a tax on trust that doesn&apos;t exist
              yet. PolyScore gives protocols the missing underwriting data, so
              proven traders borrow more against the same deposit.
            </p>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              Score-gated leverage, dynamic premiums, reputation-weighted
              limits — one integration, every trust decision.
            </p>
          </Reveal>
          <Reveal delay={140} className="flex justify-center lg:justify-end">
            <LendingMock />
          </Reveal>
        </div>
      </section>

      {/* ================= Scoring model ================= */}
      <section
        id="scoring"
        className="scroll-mt-24 border-y border-hairline bg-surface/40"
      >
        <div className="container-site py-28">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Eyebrow>Scoring model</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
              Ten factors. One number a protocol can trust.
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-ink-2">
              Built on average-cost PnL accounting: realized returns,
              mark-to-market drawdown, Sharpe and Sortino ratios, and outcome
              accuracy measured over consistent windows.
            </p>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-4xl gap-x-14 gap-y-5 sm:grid-cols-2">
            {WEIGHTS.map(([label, weight], i) => (
              <Reveal key={label} delay={(i % 2) * 60}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">{label}</span>
                  <span className="tabular-nums text-muted">{weight}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-grid">
                  <div
                    className="h-full origin-left rounded-full"
                    style={{
                      width: `${weight * 5}%`,
                      background:
                        "linear-gradient(90deg, var(--color-accent), var(--color-accent-2))",
                      animation: `bar-fill 900ms cubic-bezier(0.16,1,0.3,1) ${i * 60 + 150}ms both`,
                    }}
                  />
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/docs#methodology" className="btn-ghost group">
              Read the full methodology
              <span className="arrow-nudge" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= Developers ================= */}
      <section className="container-site py-28">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Developers</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
              One GET request to underwrite any wallet
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-ink-2">
              Seven REST endpoints cover reputation, history, risk, metrics,
              portfolio, and head-to-head comparison. JSON out, no API key,
              five-minute freshness.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/docs" className="btn-accent group">
                Explore the API
                <span className="arrow-nudge" aria-hidden="true">→</span>
              </Link>
              <Link href="/compare" className="btn-ghost">
                Compare two wallets
              </Link>
            </div>
          </Reveal>
          <Reveal delay={140} className="glow-accent transition-transform duration-500 hover:-translate-y-1.5">
            <Terminal />
          </Reveal>
        </div>
      </section>

      {/* ================= Use cases ================= */}
      <section className="border-y border-hairline bg-surface/40">
        <div className="container-site py-28">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Eyebrow>Built for builders</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
              The trust primitive behind a new class of products
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map(([title, body], i) => (
              <Reveal key={title} delay={(i % 3) * 80} className="card card-hover p-6">
                <h3 className="text-[15px] font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= Leaderboard teaser ================= */}
      {leaders.length > 0 && (
        <section className="container-site py-28">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow inline-flex items-center gap-1.5">
                <span className="animate-pulse-ring inline-block h-1.5 w-1.5 rounded-full bg-good-text" />
                Live
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                Polymarket&apos;s top traders, scored
              </h2>
            </div>
            <Link href="/leaderboard" className="btn-ghost group">
              Full leaderboard
              <span className="arrow-nudge" aria-hidden="true">→</span>
            </Link>
          </Reveal>
          <Reveal delay={100} className="card mt-10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-hairline text-left text-xs text-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">#</th>
                    <th className="px-5 py-3.5 font-medium">Trader</th>
                    <th className="hidden px-5 py-3.5 text-right font-medium sm:table-cell">
                      Volume
                    </th>
                    <th className="px-5 py-3.5 text-right font-medium">
                      Lifetime PnL
                    </th>
                    <th className="px-5 py-3.5 text-right font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {leaders.map((l) => (
                    <tr
                      key={l.proxyWallet}
                      className="border-b border-hairline/50 transition-colors last:border-b-0 hover:bg-surface-2/50"
                    >
                      <td className="px-5 py-4 tabular-nums text-muted">
                        {l.rank}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {l.userName?.startsWith("0x")
                            ? shortAddr(l.proxyWallet)
                            : l.userName}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted">
                          {shortAddr(l.proxyWallet)}
                        </p>
                      </td>
                      <td className="hidden px-5 py-4 text-right tabular-nums text-ink-2 sm:table-cell">
                        {fmtUsd(l.vol)}
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums text-good-text">
                        +{fmtUsd(l.pnl)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/${l.proxyWallet}`}
                          className="btn-ghost !px-3.5 !py-1.5 !text-xs"
                        >
                          View passport
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="relative overflow-hidden border-t border-hairline">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-320px] mx-auto h-[520px] max-w-4xl rounded-full opacity-[0.12] blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, var(--color-accent-2), transparent)",
          }}
        />
        <Reveal className="container-site flex flex-col items-center py-28 text-center">
          <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-[2.6rem]">
            Give every wallet the credit history it has already earned
          </h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted">
            Paste an address to generate a full reputation passport in seconds.
          </p>
          <div className="mt-9 flex w-full max-w-xl justify-center">
            <SearchBox large />
          </div>
        </Reveal>
      </section>
    </>
  );
}
