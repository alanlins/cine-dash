export function LoadingState({ count = 10, variant = 'grid' }: { count?: number; variant?: 'grid' | 'list' }) {
  if (variant === 'list') {
    return (
      <div className="space-y-2" aria-busy="true">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex animate-pulse gap-4 rounded-lg bg-slate-800 p-4">
            <div className="h-24 w-16 flex-shrink-0 rounded bg-slate-700" />
            <div className="flex-grow space-y-3 py-1">
              <div className="h-4 w-1/2 rounded bg-slate-700" />
              <div className="h-3 w-1/4 rounded bg-slate-700" />
              <div className="h-6 w-1/3 rounded bg-slate-700" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="mb-2 aspect-[2/3] rounded-lg bg-slate-700 md:mb-3" />
          <div className="mb-2 h-4 w-3/4 rounded bg-slate-700" />
          <div className="h-3 w-1/2 rounded bg-slate-700" />
        </div>
      ))}
    </div>
  )
}
