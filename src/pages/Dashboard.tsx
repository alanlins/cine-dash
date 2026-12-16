import { lazy, Suspense, useState } from 'react'
import { discover, getGenres, getTrending } from '@/lib/api'
import { getGenreDistribution, getRatingByYear } from '@/lib/rankings'
import { useI18n } from '@/i18n/context'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PosterCard } from '@/components/PosterCard'
import { LoadingState } from '@/components/LoadingState'
import { ErrorState } from '@/components/ErrorState'
import type { ChartData } from '@/components/DashboardCharts'
import type { MediaType } from '@/types'

// Recharts is the heaviest dependency: load it after the trending grid.
const DashboardCharts = lazy(() =>
  import('@/components/DashboardCharts').then((m) => ({ default: m.DashboardCharts })),
)

/** Three pages (60 titles) make the charts less noisy than a single page of 20. */
const CHART_SAMPLE_PAGES = 3

function ToggleButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded px-4 py-2 font-semibold transition ${active ? 'bg-primary text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
    >
      {children}
    </button>
  )
}

function ChartsSkeleton() {
  return <div className="h-80 animate-pulse rounded-lg bg-slate-800" aria-busy="true" />
}

export function Dashboard() {
  const { t, lang } = useI18n()
  const [mediaType, setMediaType] = useState<MediaType>('movie')
  const [timeWindow, setTimeWindow] = useState<'day' | 'week'>('week')
  useDocumentTitle(t('dashboard.title'))

  const trending = useQuery(`trending:${mediaType}:${timeWindow}:${lang}`, (signal) =>
    getTrending(mediaType, timeWindow, { language: lang, signal }),
  )

  // Charts don't depend on the time window: switching Today/This Week doesn't refetch them.
  const charts = useQuery<ChartData>(`charts:${mediaType}:${lang}`, async (signal) => {
    const [genres, ...pages] = await Promise.all([
      getGenres(mediaType, { language: lang }),
      ...Array.from({ length: CHART_SAMPLE_PAGES }, (_, i) =>
        discover(mediaType, { page: i + 1, sortBy: 'popularity.desc' }, { language: lang, signal }),
      ),
    ])
    const seen = new Set<number>()
    const sample = pages.flatMap((p) => p.results).filter((item) => !seen.has(item.id) && !!seen.add(item.id))
    const genreMap = new Map(genres.genres.map((g) => [g.id, g.name]))
    return {
      sampleSize: sample.length,
      genres: getGenreDistribution(sample, genreMap),
      ratingByYear: getRatingByYear(sample),
    }
  })

  const items = trending.data?.results ?? []

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">{t('dashboard.title')}</h1>

      <section aria-labelledby="trending-title" className="mb-10">
        <div className="mb-6 flex flex-col gap-4 rounded-lg bg-slate-800 p-4 md:flex-row md:items-center md:justify-between md:p-6">
          <h2 id="trending-title" className="text-lg font-bold">
            {t('dashboard.trending')}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
            <ToggleButton active={mediaType === 'movie'} onClick={() => setMediaType('movie')}>
              {t('media.movie')}
            </ToggleButton>
            <ToggleButton active={mediaType === 'tv'} onClick={() => setMediaType('tv')}>
              {t('media.tv')}
            </ToggleButton>
            <ToggleButton active={timeWindow === 'day'} onClick={() => setTimeWindow('day')}>
              {t('window.day')}
            </ToggleButton>
            <ToggleButton active={timeWindow === 'week'} onClick={() => setTimeWindow('week')}>
              {t('window.week')}
            </ToggleButton>
          </div>
        </div>

        {trending.error ? (
          <ErrorState error={trending.error} onRetry={trending.retry} />
        ) : trending.loading ? (
          <LoadingState count={10} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
            {items.slice(0, 20).map((item) => (
              <PosterCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {charts.error ? (
        <div className="rounded-lg bg-slate-800 p-6 text-center text-slate-400">
          <p className="mb-3">{t('dashboard.chartsError')}</p>
          <button
            type="button"
            onClick={charts.retry}
            className="rounded bg-slate-700 px-4 py-2 font-semibold text-white transition hover:bg-slate-600"
          >
            {t('error.retry')}
          </button>
        </div>
      ) : charts.loading || !charts.data ? (
        <ChartsSkeleton />
      ) : (
        <Suspense fallback={<ChartsSkeleton />}>
          <DashboardCharts data={charts.data} mediaType={mediaType} />
        </Suspense>
      )}
    </div>
  )
}
