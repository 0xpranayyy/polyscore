import type { CategoryExposure } from "@/lib/types";

const SERIES = [
  "var(--color-series-1)",
  "var(--color-series-2)",
  "var(--color-series-3)",
  "var(--color-series-4)",
  "var(--color-series-5)",
  "var(--color-series-6)",
];

/** Category exposure by traded volume — fixed slot order, direct labels. */
export function CategoryBars({ categories }: { categories: CategoryExposure[] }) {
  const top = categories.slice(0, 6);
  if (!top.length) {
    return <div className="text-sm text-muted">No traded volume observed.</div>;
  }
  return (
    <ul className="space-y-2.5">
      {top.map((c, i) => (
        <li key={c.category} className="flex items-center gap-3 text-sm">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-sm"
            style={{ background: SERIES[i % SERIES.length] }}
          />
          <span className="w-36 shrink-0 text-ink-2">{c.category}</span>
          <div className="h-1.5 flex-1 rounded-full bg-grid">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(2, c.share * 100)}%`,
                background: SERIES[i % SERIES.length],
              }}
            />
          </div>
          <span className="w-12 shrink-0 text-right text-xs tabular-nums text-ink-2">
            {(c.share * 100).toFixed(0)}%
          </span>
        </li>
      ))}
    </ul>
  );
}
