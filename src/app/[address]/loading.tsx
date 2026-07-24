export default function Loading() {
  return (
    <div className="container-site py-10 sm:py-14">
      <div className="card flex h-72 flex-col items-center justify-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-grid border-t-accent" />
        <p className="text-sm text-ink-2">
          Indexing wallet history and computing PolyScore…
        </p>
        <p className="text-xs text-muted">
          Large wallets can take up to ~20 seconds on first load
        </p>
      </div>
      <div className="mt-6 h-11 w-full max-w-sm animate-pulse rounded-full bg-surface" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card h-20 animate-pulse" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="card h-80 animate-pulse lg:col-span-3" />
        <div className="card h-80 animate-pulse lg:col-span-2" />
      </div>
    </div>
  );
}
