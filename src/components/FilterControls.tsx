import { Filter } from 'lucide-react'
import { useI18n } from '@/i18n/context'
import type { Genre, MediaType } from '@/types'

interface FilterControlsProps {
  mediaType: MediaType
  selectedGenre: number | null
  selectedYear: number | null
  genres: Genre[]
  onMediaTypeChange: (type: MediaType) => void
  onGenreChange: (genreId: number | null) => void
  onYearChange: (year: number | null) => void
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 50 }, (_, i) => currentYear - i)

const selectClass =
  'w-full rounded border border-slate-600 bg-slate-700 px-3 py-2 text-white focus:border-primary focus:outline-none'

export function FilterControls({
  mediaType,
  selectedGenre,
  selectedYear,
  genres,
  onMediaTypeChange,
  onGenreChange,
  onYearChange,
}: FilterControlsProps) {
  const { t } = useI18n()

  return (
    <div className="mb-6 rounded-lg bg-slate-800 p-4 md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Filter size={20} className="text-primary" aria-hidden />
        <h2 className="text-lg font-bold">{t('filters.title')}</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="filter-type" className="mb-2 block text-sm font-semibold text-slate-300">
            {t('filters.type')}
          </label>
          <select
            id="filter-type"
            value={mediaType}
            onChange={(e) => onMediaTypeChange(e.target.value as MediaType)}
            className={selectClass}
          >
            <option value="movie">{t('media.movie')}</option>
            <option value="tv">{t('media.tv')}</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-genre" className="mb-2 block text-sm font-semibold text-slate-300">
            {t('filters.genre')}
          </label>
          <select
            id="filter-genre"
            value={selectedGenre ?? ''}
            onChange={(e) => onGenreChange(e.target.value ? parseInt(e.target.value, 10) : null)}
            className={selectClass}
          >
            <option value="">{t('filters.allGenres')}</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-year" className="mb-2 block text-sm font-semibold text-slate-300">
            {t('filters.year')}
          </label>
          <select
            id="filter-year"
            value={selectedYear ?? ''}
            onChange={(e) => onYearChange(e.target.value ? parseInt(e.target.value, 10) : null)}
            className={selectClass}
          >
            <option value="">{t('filters.allYears')}</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
