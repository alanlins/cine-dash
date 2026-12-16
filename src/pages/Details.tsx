import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, PlayCircle, Star, Tv } from 'lucide-react'
import { getDetails, getImageUrl } from '@/lib/api'
import { isMovie, mediaTitle, pickTrailer, releaseYear } from '@/lib/media'
import { useI18n } from '@/i18n/context'
import { useQuery } from '@/hooks/useQuery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ErrorState } from '@/components/ErrorState'
import { TmdbImage } from '@/components/TmdbImage'
import type { MediaType } from '@/types'

function parseParams(mediaType: string | undefined, id: string | undefined): { type: MediaType; id: number } | null {
  if (mediaType !== 'movie' && mediaType !== 'tv') return null
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) return null
  return { type: mediaType, id: numericId }
}

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-6 md:py-8" aria-busy="true">
      <div className="mb-6 h-5 w-20 rounded bg-slate-700" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4 md:gap-8">
        <div className="mx-auto aspect-[2/3] w-2/3 rounded-lg bg-slate-700 md:w-full" />
        <div className="space-y-4 md:col-span-3">
          <div className="h-10 w-2/3 rounded bg-slate-700" />
          <div className="h-6 w-1/3 rounded bg-slate-700" />
          <div className="h-24 rounded bg-slate-700" />
        </div>
      </div>
    </div>
  )
}

export function Details() {
  const params = useParams<{ mediaType: string; id: string }>()
  const navigate = useNavigate()
  const { t, lang, formatNumber } = useI18n()
  const target = parseParams(params.mediaType, params.id)

  const details = useQuery(target ? `details:${target.type}:${target.id}:${lang}` : null, (signal) =>
    getDetails(target!.type, target!.id, { language: lang, signal }),
  )
  const item = details.data
  useDocumentTitle(item ? mediaTitle(item) : null)

  // Opened from a shared link there is no history to go back to.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))

  if (!target || details.error?.includes('404')) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <p className="mb-4 text-slate-400">{t('details.notFound')}</p>
        <Link to="/" className="text-primary-light hover:underline">
          {t('nav.dashboard')}
        </Link>
      </div>
    )
  }
  if (details.error) return <ErrorState error={details.error} onRetry={details.retry} />
  if (details.loading || !item) return <DetailsSkeleton />

  const title = mediaTitle(item)
  const year = releaseYear(item)
  const runtime = isMovie(item) ? item.runtime : item.episode_run_time?.[0]
  const seasons = isMovie(item) ? undefined : item.number_of_seasons
  const backdropUrl = getImageUrl(item.backdrop_path, 'w1280')
  const cast = item.credits?.cast?.slice(0, 12) ?? []
  const trailer = pickTrailer(item.videos?.results)

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {backdropUrl && (
        <div className="relative h-56 overflow-hidden md:h-96">
          <img src={backdropUrl} alt="" className="h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900" />
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
        <button
          type="button"
          onClick={goBack}
          className="mb-6 flex items-center gap-2 text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={20} aria-hidden />
          {t('details.back')}
        </button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-4 md:gap-8">
          <div className="mx-auto w-2/3 sm:w-1/2 md:col-span-1 md:w-full">
            <TmdbImage
              path={item.poster_path}
              size="w500"
              alt={title}
              eager
              fallbackText={t('common.noPoster')}
              className="w-full rounded-lg shadow-2xl"
              fallbackClassName="aspect-[2/3] w-full rounded-lg"
            />
          </div>

          <div className="md:col-span-3">
            <h1 className="mb-2 text-3xl font-bold md:text-5xl">{title}</h1>
            {item.tagline && <p className="mb-4 text-lg text-slate-400 italic">{item.tagline}</p>}

            <div className="mb-6 flex flex-wrap gap-3 text-sm md:text-base">
              <span className="flex items-center gap-2 rounded bg-amber-500/20 px-3 py-1 text-amber-300">
                <Star size={18} fill="currentColor" aria-hidden />
                <span className="font-semibold">{item.vote_average.toFixed(1)}/10</span>
              </span>

              <span className="flex items-center gap-2 rounded bg-slate-700 px-3 py-1 text-slate-300">
                <Calendar size={18} aria-hidden />
                {year || t('common.na')}
              </span>

              {!!runtime && (
                <span className="flex items-center gap-2 rounded bg-slate-700 px-3 py-1 text-slate-300">
                  <Clock size={18} aria-hidden />
                  {t('details.minutes', { count: runtime })}
                </span>
              )}

              {!!seasons && (
                <span className="flex items-center gap-2 rounded bg-slate-700 px-3 py-1 text-slate-300">
                  <Tv size={18} aria-hidden />
                  {t('details.seasons', { count: seasons })}
                </span>
              )}

              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded bg-primary px-3 py-1 font-semibold text-white transition hover:bg-primary-light"
                >
                  <PlayCircle size={18} aria-hidden />
                  {t('details.trailer')}
                </a>
              )}
            </div>

            {item.genres && item.genres.length > 0 && (
              <div className="mb-6">
                <h2 className="mb-2 text-sm font-semibold text-slate-400">{t('details.genres')}</h2>
                <div className="flex flex-wrap gap-2">
                  {item.genres.map((genre) => (
                    <span key={genre.id} className="rounded-full bg-primary/20 px-3 py-1 text-sm text-primary-light">
                      {genre.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-8">
              <h2 className="mb-2 text-lg font-bold">{t('details.overview')}</h2>
              <p className="text-sm leading-relaxed text-slate-300 md:text-base">
                {item.overview || t('details.noOverview')}
              </p>
            </div>

            <div className="mb-8 rounded-lg bg-slate-800 p-4 md:p-6">
              <h2 className="mb-4 text-lg font-bold">{t('details.stats')}</h2>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm text-slate-400">{t('details.voteCount')}</dt>
                  <dd className="text-2xl font-bold">{formatNumber(item.vote_count)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-400">{t('details.popularity')}</dt>
                  <dd className="text-2xl font-bold">{formatNumber(Math.round(item.popularity * 10) / 10)}</dd>
                </div>
              </dl>
            </div>

            {cast.length > 0 && (
              <div>
                <h2 className="mb-4 text-lg font-bold">{t('details.cast')}</h2>
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {cast.map((member) => (
                    <li key={`${member.id}-${member.character}`} className="overflow-hidden rounded-lg bg-slate-800">
                      <TmdbImage
                        path={member.profile_path}
                        size="w185"
                        alt={member.name}
                        fallbackText={t('common.noImage')}
                        className="aspect-[2/3] w-full object-cover"
                      />
                      <div className="p-3">
                        <p className="line-clamp-1 text-sm font-semibold">{member.name}</p>
                        <p className="line-clamp-1 text-xs text-slate-400">{member.character}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
