export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="min-h-full bg-slate-50 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="space-y-6">
        {/* Dashboard heading skeleton */}
        <div className="space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-64 max-w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-200" />
        </div>

        {/* Stat cards skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-8 w-16 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-3 w-32 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>

        {/* Chart / table skeleton */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
          <div className="mt-5 h-64 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>

      <span className="sr-only">Loading dashboard content...</span>
    </div>
  );
}
