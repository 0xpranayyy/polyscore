import { fmtUsd } from "@/lib/format";
import type { PmPosition } from "@/lib/types";

export function PositionsTable({ positions }: { positions: PmPosition[] }) {
  if (!positions.length) {
    return <div className="text-sm text-muted">No open positions.</div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-hairline text-left text-xs text-muted">
            <th className="py-2 pr-4 font-normal">Market</th>
            <th className="py-2 pr-4 font-normal">Outcome</th>
            <th className="py-2 pr-4 text-right font-normal">Value</th>
            <th className="py-2 pr-4 text-right font-normal">PnL</th>
            <th className="py-2 text-right font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {positions.slice(0, 12).map((p) => (
            <tr key={p.asset} className="border-b border-hairline/50">
              <td className="max-w-md truncate py-2.5 pr-4 text-ink-2" title={p.title}>
                {p.title}
              </td>
              <td className="py-2.5 pr-4">{p.outcome}</td>
              <td className="py-2.5 pr-4 text-right tabular-nums">
                {fmtUsd(p.currentValue)}
              </td>
              <td
                className="py-2.5 pr-4 text-right tabular-nums"
                style={{
                  color:
                    p.cashPnl >= 0
                      ? "var(--color-good-text)"
                      : "var(--color-critical)",
                }}
              >
                {p.cashPnl >= 0 ? "+" : ""}
                {fmtUsd(p.cashPnl)}
              </td>
              <td className="py-2.5 text-right text-xs text-muted">
                {p.redeemable ? "Redeemable" : "Open"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
