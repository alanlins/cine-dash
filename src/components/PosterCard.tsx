import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import { isMovie, releaseYear } from '@/lib/media'
import { TmdbImage } from './TmdbImage'
import type { MediaItem } from '@/types'

export function PosterCard({ item }: { item: MediaItem }) {
  const { t } = useI18n()
  const title = isMovie(item) ? item.title : item.name
  const year = releaseYear(item)
  const mediaType = isMovie(item) ? 'movie' : 'tv'

  return (
    <Link
      to={`/details/${mediaType}/${item.id}`}
      className="group block overflow-hidden rounded-lg bg-slate-800 shadow-lg transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-light"
    >
      <div className="aspect-[2/3] overflow-hidden bg-slate-700">
        <TmdbImage
          path={item.poster_path}
          size="w342"
          alt={title}
          fallbackText={t('common.noPoster')}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          fallbackClassName="h-full w-full"
        />
      </div>

      <div className="p-3 md:p-4">
        <h3 className="mb-2 line-clamp-2 text-sm font-semibold md:text-base">{title}</h3>

        <div className="flex items-center justify-between text-xs md:text-sm">
          <span className="text-slate-400">{year || t('common.na')}</span>

          <span className="flex items-center gap-1 rounded bg-amber-500/20 px-2 py-1 text-amber-300">
            <Star size={14} fill="currentColor" aria-hidden />
            <span className="font-semibold">{item.vote_count > 0 ? item.vote_average.toFixed(1) : '–'}</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
