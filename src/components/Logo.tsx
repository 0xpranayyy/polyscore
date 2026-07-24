/**
 * PolyScore mark: a rounded hexagon — the shape of a verification badge —
 * wrapped around a checkmark. Trust, made geometric.
 */
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3L19.79 7.5V16.5L12 21L4.21 16.5V7.5L12 3Z"
        stroke="url(#ps-hex)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M8.5 12.3L10.9 14.8L16 9.3"
        stroke="var(--color-ink)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="ps-hex" x1="4.2" y1="3" x2="19.8" y2="21">
          <stop stopColor="var(--color-brand-1)" />
          <stop offset="1" stopColor="var(--color-brand-2)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span
        className="font-semibold tracking-tight text-ink"
        style={{ fontSize: size * 0.72 }}
      >
        PolyScore
      </span>
    </span>
  );
}
