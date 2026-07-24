export default function Loading() {
  return (
    <div className="container-site py-16 sm:py-20">
      <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
      <div className="mt-5 h-9 w-72 animate-pulse rounded-lg bg-surface-2" />
      <div className="card mt-10 h-28 animate-pulse" />
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card h-[480px] animate-pulse" />
        <div className="card h-[480px] animate-pulse" />
      </div>
    </div>
  );
}
