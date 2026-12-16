import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { search } from '@/lib/api'
import { useI18n } from '@/i18n/context'
import { usePagedQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PosterCard } from '@/components/PosterCard'
import { LoadingState } from '@/components/LoadingState'
import { ErrorState } from '@/components/ErrorState'
import { SearchInput } from '@/components/SearchInput'
import { LoadMore } from '@/components/RankingPage'
import type { MediaType } from '@/types'

export function Search() {
  const { t, lang, formatNumber } = useI18n()
  // Query and type live in the URL: shareable links and working back/forward.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const mediaType: MediaType = params.get('type') === 'tv' ? 'tv' : 'movie'
  const trimmed = query.trim()
  useDocumentTitle(trimmed ? `${t('search.title')}: ${trimmed}` : t('search.title'))

  const update = (next: { q?: string; type?: MediaType }) => {
    const q = next.q ?? query
    const type = next.type ?? mediaType
    const out = new URLSearchParams()
    if (q) out.set('q', q)
    if (type === 'tv') out.set('type', 'tv')
    // Typing replaces the history entry; switching type adds one.
    setParams(out, { replace: next.q !== undefined })
  }

  const results = usePagedQuery(
    trimmed ? `search:${mediaType}:${trimmed}:${lang}` : null,
    useCallback(
      (page: number, signal: AbortSignal) => search(mediaType, trimmed, page, { language: lang, signal }),
      [mediaType, trimmed, lang],
    ),
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <div className="mb-8">
        <h1 className="mb-6 text-3xl font-bold md:text-4xl">{t('search.title')}</h1>

        <SearchInput
          value={query}
          onChange={(q) => update({ q })}
          placeholder={t('search.placeholder')}
          label={t('search.label')}
          clearLabel={t('search.clear')}
        />

        <div className="mt-4 flex gap-2">
          {(['movie', 'tv'] as const).map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={mediaType === type}
              onClick={() => update({ type })}
              className={`rounded px-4 py-2 font-semibold transition ${
                mediaType === type ? 'bg-primary text-white' : 'bg-slate-700 hover:bg-slate-600'
              }`}
            >
              {t(type === 'movie' ? 'media.movie' : 'media.tv')}
            </button>
          ))}
        </div>
      </div>

      {!trimmed ? (
        <p className="py-12 text-center text-lg text-slate-400">{t('search.prompt')}</p>
      ) : results.error && results.items.length === 0 ? (
        <ErrorState error={results.error} onRetry={results.retry} />
      ) : results.initialLoading ? (
        <LoadingState count={10} />
      ) : results.items.length === 0 ? (
        <p className="py-12 text-center text-lg text-slate-400">{t('search.noResults', { query: trimmed })}</p>
      ) : (
        <>
          <p className="mb-6 text-slate-400">{t('search.found', { total: formatNumber(results.totalResults) })}</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
            {results.items.map((item) => (
              <PosterCard key={item.id} item={item} />
            ))}
          </div>
          <LoadMore
            shown={results.items.length}
            total={results.totalResults}
            hasMore={results.hasMore}
            loading={results.loading}
            error={results.error}
            onLoadMore={results.loadMore}
            onRetry={results.retry}
          />
        </>
      )}
    </div>
  )
}
