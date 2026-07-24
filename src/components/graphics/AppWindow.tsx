/** Browser-window chrome used to frame product mockups. */
export function AppWindow({
  url,
  children,
  className = "",
}: {
  url: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl shadow-black/60 ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-hairline bg-surface-2/60 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a38]" />
        </span>
        <span className="mx-auto flex items-center gap-1.5 rounded-md bg-page/70 px-3 py-1 font-mono text-[11px] text-muted">
          <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <rect x="2" y="5" width="8" height="6" rx="1" stroke="currentColor" strokeWidth="1.2" />
            <path d="M4 5V3.5a2 2 0 0 1 4 0V5" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          {url}
        </span>
        <span className="w-12" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}
