/** Side-by-side loan-terms mockup: underwriting with vs without PolyScore. */
export function LendingMock() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="rounded-2xl border border-hairline bg-surface p-5 opacity-70">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted">Without reputation</p>
          <span className="rounded-full border border-hairline px-2 py-0.5 text-[10px] text-muted">
            Anonymous wallet
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-muted">Deposit</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">$1,000</p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mb-1 text-muted">
            <path d="M4 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="text-right">
            <p className="text-[11px] text-muted">Can borrow</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">$500</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-grid">
          <div className="h-full w-1/2 rounded-full bg-baseline" />
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-2xl border p-5"
        style={{
          borderColor: "rgba(57,135,229,0.35)",
          background:
            "linear-gradient(160deg, rgba(57,135,229,0.12), var(--color-surface) 55%)",
        }}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-ink-2">With PolyScore</p>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{
              background: "rgba(12,163,12,0.15)",
              color: "var(--color-good-text)",
            }}
          >
            873 · AAA
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-muted">Deposit</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">$1,000</p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mb-1 text-accent">
            <path d="M4 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="text-right">
            <p className="text-[11px] text-muted">Can borrow</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-gradient">
              $850
            </p>
          </div>
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-grid">
          <div
            className="h-full w-[85%] rounded-full"
            style={{
              background:
                "linear-gradient(90deg, var(--color-accent), var(--color-accent-2))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
