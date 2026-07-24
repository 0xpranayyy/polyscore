const GRADES: Array<[string, string, string]> = [
  ["AAA", "860+", "Institutional grade"],
  ["AA", "810+", "Excellent"],
  ["A", "750+", "Strong"],
  ["BBB", "690+", "Sound"],
  ["BB", "630+", "Speculative"],
  ["B", "560+", "Volatile"],
  ["CCC", "470+", "High risk"],
  ["D", "<470", "Distressed"],
];

function tone(i: number): string {
  if (i < 3) return "var(--color-good-text)";
  if (i < 5) return "var(--color-warning)";
  if (i < 7) return "var(--color-serious)";
  return "var(--color-critical)";
}

/** The AAA→D rating ladder as a product graphic. */
export function GradeLadder() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl shadow-black/60">
      <ul>
        {GRADES.map(([grade, cutoff, label], i) => (
          <li
            key={grade}
            className="flex items-center gap-4 border-b border-hairline px-5 py-3 last:border-b-0"
            style={{
              background: `linear-gradient(90deg, color-mix(in oklab, ${tone(i)} ${13 - i}%, transparent), transparent 60%)`,
            }}
          >
            <span
              className="w-12 text-base font-semibold tracking-tight"
              style={{ color: tone(i) }}
            >
              {grade}
            </span>
            <span className="w-14 font-mono text-[11px] tabular-nums text-muted">
              {cutoff}
            </span>
            <span className="flex-1 text-[13px] text-ink-2">{label}</span>
            <span
              className="h-1.5 rounded-full"
              style={{
                width: `${72 - i * 8}px`,
                background: tone(i),
                opacity: 0.85,
              }}
              aria-hidden="true"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
