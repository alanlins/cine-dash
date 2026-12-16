export type MediaType = 'movie' | 'tv'

export type Language = 'pt-BR' | 'en-US'

export interface Movie {
  id: number
  title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  popularity: number
  genre_ids: number[]
  runtime?: number
  tagline?: string
  genres?: Genre[]
  credits?: Credits
  videos?: { results: Video[] }
}

export interface TVShow {
  id: number
  name: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  first_air_date: string
  vote_average: number
  vote_count: number
  popularity: number
  genre_ids: number[]
  episode_run_time?: number[]
  number_of_seasons?: number
  tagline?: string
  genres?: Genre[]
  credits?: Credits
  videos?: { results: Video[] }
}

export type MediaItem = Movie | TVShow

/** Details responses carry `genres` instead of `genre_ids`. */
export type MediaDetails = MediaItem

export interface Genre {
  id: number
  name: string
}

export interface GenreList {
  genres: Genre[]
}

export interface PagedResponse<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

export type DiscoverResponse = PagedResponse<MediaItem>
export type TrendingResponse = PagedResponse<MediaItem>
export type SearchResponse = PagedResponse<MediaItem>

export interface Credits {
  cast?: CastMember[]
}

export interface CastMember {
  id: number
  name: string
  character: string
  profile_path: string | null
}

export interface Video {
  key: string
  site: string
  type: string
  official?: boolean
}

export interface RankingItem {
  id: number
  title: string
  rating: number
  voteCount: number
  year: number
  posterPath: string | null
}
