import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { fmtUsd, shortAddr } from "@/lib/format";
import { fetchLeaderboard } from "@/lib/polymarket";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Polymarket's top traders by lifetime PnL — open any wallet's reputation passport.",
};

export default async function LeaderboardPage() {
  const leaders = await fetchLeaderboard(50).catch(() => []);

  return (
    <div className="container-site py-16 sm:py-20">
      <Reveal>
        <p className="eyebrow inline-flex items-center gap-1.5">
          <span className="animate-pulse-ring inline-block h-1.5 w-1.5 rounded-full bg-good-text" />
          Live from Polymarket
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Top traders by lifetime PnL
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-ink-2">
          Every trader below has a public reputation passport. Open one to see
          their PolyScore, risk grade, and full behavioral breakdown — or paste
          any other address on the{" "}
          <Link href="/#score" className="link-underline text-accent">
            home page
          </Link>
          .
        </p>
      </Reveal>

      {leaders.length === 0 ? (
        <div className="card mt-10 p-10 text-center text-sm text-muted">
          The Polymarket leaderboard is temporarily unavailable. Try again in a
          minute.
        </div>
      ) : (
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
                        className="btn-ghost tap-scale !px-3.5 !py-1.5 !text-xs"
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
      )}
      <p className="mt-6 text-xs text-muted">
        Rankings and PnL come directly from Polymarket&apos;s public
        leaderboard, refreshed every five minutes.
      </p>
    </div>
  );
}
