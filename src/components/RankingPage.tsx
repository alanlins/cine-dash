import { useCallback, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { discover, getGenres } from '@/lib/api'
import { useI18n } from '@/i18n/context'
import { usePagedQuery, useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { DiscoverFilters } from '@/lib/api'
import type { MediaItem, MediaType, RankingItem } from '@/types'
import { ErrorState } from './ErrorState'
import { FilterControls } from './FilterControls'
import { LoadingState } from './LoadingState'
import { TmdbImage } from './TmdbImage'

interface RankingPageProps {
  title: string
  subtitle: string
  sortBy: NonNullable<DiscoverFilters['sortBy']>
  minVotes?: number
  rank: (items: MediaItem[]) => RankingItem[]
  badge: (position: number) => ReactNode
}

/** Shared page for Top Rated and Most Popular: filters, ranked list and "load more". */
export function RankingPage({ title, subtitle, sortBy, minVotes, rank, badge }: RankingPageProps) {
  const { t, lang, formatNumber } = useI18n()
  const [mediaType, setMediaTypeState] = useState<MediaType>('movie')
  const [genreId, setGenreId] = useState<number | null>(null)
  const [year, setYear] = useState<number | null>(null)
  useDocumentTitle(title)

  // Genre ids differ between movies and TV: drop the genre when switching.
  const setMediaType = (type: MediaType) => {
    setMediaTypeState(type)
    setGenreId(null)
  }

  const genres = useQuery(`genres:${mediaType}:${lang}`, () => getGenres(mediaType, { language: lang }))

  const list = usePagedQuery(
    `${sortBy}:${mediaType}:${genreId}:${year}:${lang}`,
    useCallback(
      (page: number, signal: AbortSignal) =>
        discover(mediaType, { page, sortBy, genreId, year, minVotes }, { language: lang, signal }),
      [mediaType, sortBy, genreId, year, minVotes, lang],
    ),
  )

  const rankings = rank(list.items)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold md:text-4xl">{title}</h1>
        <p className="text-sm text-slate-400 md:text-base">{subtitle}</p>
      </div>

      <FilterControls
        mediaType={mediaType}
        selectedGenre={genreId}
        selectedYear={year}
        genres={genres.data?.genres ?? []}
        onMediaTypeChange={setMediaType}
        onGenreChange={setGenreId}
        onYearChange={setYear}
      />

      {list.error && list.items.length === 0 ? (
        <ErrorState error={list.error} onRetry={list.retry} />
      ) : list.initialLoading ? (
        <LoadingState variant="list" count={8} />
      ) : rankings.length === 0 ? (
        <div className="py-12 text-center text-slate-400">
          <p>{t('list.empty')}</p>
        </div>
      ) : (
        <>
          <ol className="space-y-2">
            {rankings.map((item, index) => (
              <li key={item.id}>
                <Link
                  to={`/details/${mediaType}/${item.id}`}
                  className="group flex gap-4 rounded-lg bg-slate-800 p-3 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-primary-light md:p-4"
                >
                  <div className="h-24 w-16 flex-shrink-0 overflow-hidden rounded bg-slate-700">
                    <TmdbImage
                      path={item.posterPath}
                      size="w185"
                      alt={item.title}
                      fallbackText={t('common.noImage')}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-grow">
                    <div className="mb-1 flex items-start gap-3">
                      <span className="flex flex-shrink-0 items-center gap-1 text-2xl font-bold">{badge(index + 1)}</span>
                      <div className="min-w-0 flex-grow">
                        <h3 className="truncate text-base font-bold transition group-hover:text-primary-light md:text-lg">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-400">{item.year || t('common.na')}</p>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="flex items-center gap-1 rounded bg-amber-500/20 px-3 py-1 text-amber-300">
                        <Star size={16} fill="currentColor" aria-hidden />
                        <span className="font-semibold">{item.rating.toFixed(1)}</span>
                      </span>
                      <span className="text-sm text-slate-400">
                        {t('list.votes', { count: formatNumber(item.voteCount) })}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ol>

          <LoadMore
            shown={rankings.length}
            total={list.totalResults}
            hasMore={list.hasMore}
            loading={list.loading}
            error={list.error}
            onLoadMore={list.loadMore}
            onRetry={list.retry}
          />
        </>
      )}
    </div>
  )
}

interface LoadMoreProps {
  shown: number
  total: number
  hasMore: boolean
  loading: boolean
  error: string | null
  onLoadMore: () => void
  onRetry: () => void
}

export function LoadMore({ shown, total, hasMore, loading, error, onLoadMore, onRetry }: LoadMoreProps) {
  const { t, formatNumber } = useI18n()
  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <p className="text-sm text-slate-400" aria-live="polite">
        {t('list.showing', { shown: formatNumber(shown), total: formatNumber(total) })}
      </p>
      {error ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-slate-700 px-6 py-2 font-semibold transition hover:bg-slate-600"
        >
          {t('error.retry')}
        </button>
      ) : (
        (hasMore || loading) && (
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loading}
            className="rounded-lg bg-primary px-6 py-2 font-semibold text-white transition hover:bg-primary-light disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? t('list.loading') : t('list.loadMore')}
          </button>
        )
      )}
    </div>
  )
}
