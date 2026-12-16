import type { MediaItem, Movie, Video } from '@/types'

export function isMovie(item: MediaItem): item is Movie {
  return 'title' in item
}

export function mediaTitle(item: MediaItem): string {
  return isMovie(item) ? item.title : item.name
}

/** Release (movie) or first air (TV) year; 0 when TMDB has no date. */
export function releaseYear(item: MediaItem): number {
  const date = isMovie(item) ? item.release_date : item.first_air_date
  return date ? parseInt(date.slice(0, 4), 10) || 0 : 0
}

/** Best YouTube trailer: official trailers first, then any trailer, then a teaser. */
export function pickTrailer(videos: Video[] | undefined): Video | null {
  const youtube = (videos ?? []).filter((v) => v.site === 'YouTube')
  return (
    youtube.find((v) => v.type === 'Trailer' && v.official) ??
    youtube.find((v) => v.type === 'Trailer') ??
    youtube.find((v) => v.type === 'Teaser') ??
    null
  )
}
