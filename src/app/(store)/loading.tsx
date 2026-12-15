export default function Loading() {
  return (
    <div className="container-site section" aria-busy="true" aria-label="Loading">
      <div className="skeleton mb-4 h-8 w-64 rounded-lg" />
      <div className="skeleton mb-10 h-4 w-96 max-w-full rounded" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
            <div className="skeleton aspect-square" />
            <div className="space-y-2 p-4">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-full rounded" />
              <div className="skeleton h-9 w-full rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
