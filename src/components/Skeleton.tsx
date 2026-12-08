/** Grey placeholder blocks shown while a page loads. */
export function PageSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading" className="animate-pulse">
      <div className="mb-2 h-7 w-48 rounded-lg bg-raised" />
      <div className="mb-6 h-4 w-72 max-w-full rounded-lg bg-raised" />
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex gap-2"><div className="h-5 w-12 rounded-full bg-raised" /><div className="h-5 w-14 rounded-full bg-raised" /></div>
            <div className="mt-3 h-5 w-2/3 rounded-lg bg-raised" />
            <div className="mt-2 h-4 w-1/2 rounded-lg bg-raised" />
            <div className="mt-4 h-1.5 w-full rounded-full bg-raised" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
