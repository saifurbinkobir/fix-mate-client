// Shown while the filtered services are being fetched on the server.
export default function ServiceGridSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mt-10 h-24 animate-pulse rounded-2xl bg-white shadow-sm" />

      <div className="mt-6 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="aspect-[4/3] animate-pulse bg-slate-200" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="mt-6 flex items-end justify-between">
                <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-9 w-24 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
