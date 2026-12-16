import type {
  DiscoverResponse,
  GenreList,
  Language,
  MediaDetails,
  MediaType,
  SearchResponse,
  TrendingResponse,
} from '@/types'

const BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

/** TMDB never serves a page past 500, whatever total_pages says. */
export const MAX_TMDB_PAGE = 500

/** Below this many votes a 10.0 average means nothing (two friends voting). */
export const MIN_VOTES_TOP_RATED = 200

// Read at call time (not module load) so tests can stub it.
function apiKey(): string | undefined {
  return import.meta.env.VITE_TMDB_API_KEY
}

export function isApiKeyConfigured(): boolean {
  return !!apiKey()
}

export function getMissingKeyError(): string {
  return `TMDB API key is not configured. Create a .env file in the project root with: VITE_TMDB_API_KEY=your_key_here. Get a free key at https://www.themoviedb.org/settings/api`
}

export interface RequestOptions {
  language?: Language
  signal?: AbortSignal
}

type Params = Record<string, string | number | undefined | null>

/** Builds the request URL without the key (kept out so it is testable and never logged). */
export function buildUrl(endpoint: string, params: Params = {}, language?: Language): URL {
  const url = new URL(`${BASE_URL}${endpoint}`)
  if (language) url.searchParams.set('language', language)
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }
  return url
}

async function fetchFromAPI<T>(endpoint: string, params: Params = {}, options: RequestOptions = {}): Promise<T> {
  const key = apiKey()
  if (!key) throw new Error(getMissingKeyError())

  const url = buildUrl(endpoint, params, options.language)
  url.searchParams.set('api_key', key)

  const response = await fetch(url.toString(), { signal: options.signal })
  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status} ${response.statusText}`.trim())
  }
  return response.json() as Promise<T>
}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

// Trending
export function getTrending(
  mediaType: MediaType,
  timeWindow: 'day' | 'week',
  options?: RequestOptions,
): Promise<TrendingResponse> {
  return fetchFromAPI(`/trending/${mediaType}/${timeWindow}`, {}, options)
}

// Discover
export interface DiscoverFilters {
  page?: number
  sortBy?: 'popularity.desc' | 'vote_average.desc'
  genreId?: number | null
  year?: number | null
  minVotes?: number
}

/** Maps the UI filters to TMDB's names, which differ between movies and TV. */
export function discoverParams(mediaType: MediaType, filters: DiscoverFilters): Params {
  return {
    page: Math.min(filters.page ?? 1, MAX_TMDB_PAGE),
    sort_by: filters.sortBy ?? 'popularity.desc',
    with_genres: filters.genreId ?? undefined,
    [mediaType === 'movie' ? 'primary_release_year' : 'first_air_date_year']: filters.year ?? undefined,
    'vote_count.gte': filters.minVotes,
  }
}

export function discover(
  mediaType: MediaType,
  filters: DiscoverFilters = {},
  options?: RequestOptions,
): Promise<DiscoverResponse> {
  return fetchFromAPI(`/discover/${mediaType}`, discoverParams(mediaType, filters), options)
}

// Genres change rarely: one request per media type and language per session.
const genreCache = new Map<string, Promise<GenreList>>()

export function getGenres(mediaType: MediaType, options: RequestOptions = {}): Promise<GenreList> {
  const cacheKey = `${mediaType}:${options.language ?? ''}`
  let cached = genreCache.get(cacheKey)
  if (!cached) {
    // No signal: the shared promise must not die with the first caller.
    cached = fetchFromAPI<GenreList>(`/genre/${mediaType}/list`, {}, { language: options.language })
    cached.catch(() => genreCache.delete(cacheKey))
    genreCache.set(cacheKey, cached)
  }
  return cached
}

export function clearGenreCache(): void {
  genreCache.clear()
}

// Search
export function search(
  mediaType: MediaType,
  query: string,
  page: number = 1,
  options?: RequestOptions,
): Promise<SearchResponse> {
  return fetchFromAPI(`/search/${mediaType}`, { query, page: Math.min(page, MAX_TMDB_PAGE) }, options)
}

// Details
export function getDetails(mediaType: MediaType, id: number, options: RequestOptions = {}): Promise<MediaDetails> {
  const videoLanguages = options.language ? `${options.language.slice(0, 2)},en,null` : undefined
  return fetchFromAPI(
    `/${mediaType}/${id}`,
    { append_to_response: 'credits,videos', include_video_language: videoLanguages },
    options,
  )
}

export type ImageSize = 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original'

export function getImageUrl(path: string | null | undefined, size: ImageSize = 'w500'): string {
  if (!path) return ''
  return `${IMAGE_BASE_URL}/${size}${path}`
}
