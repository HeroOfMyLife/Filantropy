export default function BrowseLoading() {
  return (
    <div className="min-h-screen">
      <div className="h-[70px] border-b border-border bg-surface" />
      <div className="px-6 pb-5 pt-6 md:px-7">
        <div className="mb-3 h-7 w-80 max-w-full animate-pulse rounded bg-surface-tint" />
        <div className="mb-5 h-4 w-56 max-w-full animate-pulse rounded bg-surface-tint" />
        <div className="h-11 w-full animate-pulse rounded-pill bg-surface-tint" />
      </div>
      <div className="grid grid-cols-1 gap-4 px-6 pb-10 sm:grid-cols-2 md:px-7 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-card border border-border bg-surface">
            <div className="h-[110px] w-full animate-pulse bg-surface-tint" />
            <div className="space-y-2 p-3.5">
              <div className="h-4 w-3/4 animate-pulse rounded bg-surface-tint" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-surface-tint" />
              <div className="h-9 w-full animate-pulse rounded-pill bg-surface-tint" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
