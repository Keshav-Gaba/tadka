/** Recipe screen placeholder while the cache lookup runs. Shapes match the real layout. */
export function RecipeSkeleton() {
  const bar = "animate-pulse rounded-chip bg-surface-muted motion-reduce:animate-none";
  return (
    <main aria-busy="true" aria-label="Loading recipe" className="mx-auto flex w-full max-w-reading flex-1 flex-col gap-6 px-4 pt-4 sm:px-6 sm:pt-8">
      <div className={`${bar} aspect-video w-full rounded-card`} />
      <div className={`${bar} h-9 w-3/4`} />
      <div className={`${bar} h-5 w-1/2`} />
      <div className="flex gap-4">
        <div className={`${bar} h-5 w-24`} />
        <div className={`${bar} h-5 w-20`} />
        <div className={`${bar} h-5 w-16`} />
      </div>
      <div className={`${bar} h-14 w-full rounded-button`} />
      <div className="flex flex-col gap-3 rounded-card border border-border p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex justify-between">
            <div className={`${bar} h-5 w-2/5`} />
            <div className={`${bar} h-5 w-16`} />
          </div>
        ))}
      </div>
    </main>
  );
}
