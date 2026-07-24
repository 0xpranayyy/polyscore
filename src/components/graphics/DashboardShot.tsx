import { ScoreGauge } from "@/components/ScoreGauge";
import { AppWindow } from "./AppWindow";

const BARS: Array<[string, number]> = [
  ["Accuracy", 88],
  ["Consistency", 82],
  ["Profitability", 91],
  ["Risk Mgmt", 76],
  ["Drawdown", 84],
];

const SPARK = [742, 748, 761, 758, 784, 812, 809, 828, 841, 852, 861, 873];

/** Hero product shot: the wallet passport dashboard, composed in HTML. */
export function DashboardShot() {
  const min = Math.min(...SPARK) - 14;
  const max = Math.max(...SPARK) + 14;
  const pts = SPARK.map((v, i) => {
    const x = (i / (SPARK.length - 1)) * 380 + 6;
    const y = 84 - ((v - min) / (max - min)) * 68;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const lastY = 84 - ((SPARK[SPARK.length - 1] - min) / (max - min)) * 68;

  return (
    <AppWindow url="mypolyscore.xyz/0x7a3f…c942">
      <div className="grid gap-px bg-hairline sm:grid-cols-[1fr_1.35fr]">
        {/* Left: identity + gauge */}
        <div className="flex flex-col items-center bg-surface px-6 py-7">
          <div className="flex w-full items-center justify-between">
            <div>
              <p className="text-sm font-semibold">nostradamus.eth</p>
              <p className="mt-0.5 font-mono text-[10px] text-muted">
                0x7a3f…c942
              </p>
            </div>
            <span className="rounded-full bg-good/15 px-2.5 py-1 text-[10px] font-semibold text-good-text">
              Low risk
            </span>
          </div>
          <div className="mt-3">
            <ScoreGauge score={873} grade="AAA" size={158} />
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {["Politics Specialist", "Long-term"].map((d) => (
              <span
                key={d}
                className="rounded-full border border-hairline px-2 py-0.5 text-[10px] text-ink-2"
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        {/* Right: timeline + components */}
        <div className="flex flex-col bg-surface">
          <div className="border-b border-hairline px-6 py-5">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-medium text-ink-2">
                Reputation timeline
              </p>
              <p className="text-[11px] tabular-nums text-good-text">
                +131 · 12 mo
              </p>
            </div>
            <svg viewBox="0 0 392 92" className="mt-3 h-24 w-full" aria-hidden="true">
              <defs>
                <linearGradient id="ds-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="var(--color-series-1)" stopOpacity="0.22" />
                  <stop offset="1" stopColor="var(--color-series-1)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={`6,84 ${pts} 386,84`} fill="url(#ds-fill)" />
              <polyline
                points={pts}
                fill="none"
                stroke="var(--color-series-1)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="386" cy={lastY} r="3.5" fill="var(--color-series-1)" stroke="var(--color-surface)" strokeWidth="2" />
            </svg>
          </div>
          <div className="grid flex-1 grid-cols-1 gap-px bg-hairline sm:grid-cols-2">
            <div className="bg-surface px-6 py-5">
              <p className="text-xs font-medium text-ink-2">Score factors</p>
              <ul className="mt-3 space-y-2.5">
                {BARS.map(([label, v]) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 text-[11px] text-muted">
                      {label}
                    </span>
                    <span className="h-1 flex-1 rounded-full bg-grid">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${v}%`,
                          background:
                            "linear-gradient(90deg, var(--color-accent), var(--color-accent-2))",
                        }}
                      />
                    </span>
                    <span className="w-6 text-right text-[11px] tabular-nums text-ink-2">
                      {v}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-px bg-hairline">
              {(
                [
                  ["Accuracy", "71%"],
                  ["Sharpe", "2.31"],
                  ["Drawdown", "8%"],
                  ["Markets", "3,814"],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="bg-surface px-5 py-4">
                  <p className="text-[10px] text-muted">{label}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppWindow>
  );
}
