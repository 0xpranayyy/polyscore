import type { ScoreComponent } from "@/lib/types";

/** Score breakdown: one thin bar per weighted component, direct-labeled. */
export function ComponentBars({ components }: { components: ScoreComponent[] }) {
  return (
    <ul className="space-y-3">
      {components.map((c) => (
        <li key={c.key} title={c.detail}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink-2">
              {c.label}
              <span className="ml-2 text-xs text-muted">
                {Math.round(c.weight * 100)}%
              </span>
            </span>
            <span className="font-medium tabular-nums">{c.score}</span>
          </div>
          <div className="mt-1 h-1.5 w-full rounded-full bg-grid">
            <div
              className="h-full rounded-full bg-series-1"
              style={{ width: `${c.score}%` }}
            />
          </div>
          <div className="mt-1 text-xs text-muted">{c.detail}</div>
        </li>
      ))}
    </ul>
  );
}
