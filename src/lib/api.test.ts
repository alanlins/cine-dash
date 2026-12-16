import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildUrl,
  clearGenreCache,
  discover,
  discoverParams,
  getGenres,
  getImageUrl,
  getMissingKeyError,
  isApiKeyConfigured,
  MIN_VOTES_TOP_RATED,
} from './api'

describe('API configuration', () => {
  it('provides a helpful error message for a missing API key', () => {
    const error = getMissingKeyError()
    expect(error).toContain('VITE_TMDB_API_KEY')
    expect(error).toContain('.env')
    expect(error).toContain('themoviedb.org')
  })

  it('reads the key at call time', () => {
    vi.stubEnv('VITE_TMDB_API_KEY', '')
    expect(isApiKeyConfigured()).toBe(false)
    vi.stubEnv('VITE_TMDB_API_KEY', 'abc')
    expect(isApiKeyConfigured()).toBe(true)
    vi.unstubAllEnvs()
  })
})

describe('buildUrl', () => {
  it('adds language and skips empty params', () => {
    const url = buildUrl('/discover/movie', { page: 2, with_genres: undefined, query: '' }, 'pt-BR')
    expect(url.pathname).toBe('/3/discover/movie')
    expect(url.searchParams.get('language')).toBe('pt-BR')
    expect(url.searchParams.get('page')).toBe('2')
    expect(url.searchParams.has('with_genres')).toBe(false)
    expect(url.searchParams.has('query')).toBe(false)
    expect(url.searchParams.has('api_key')).toBe(false)
  })
})

describe('discoverParams', () => {
  it('asks TMDB for the minimum vote count (Top Rated was empty without it)', () => {
    const params = discoverParams('movie', { sortBy: 'vote_average.desc', minVotes: MIN_VOTES_TOP_RATED })
    expect(params['vote_count.gte']).toBe(200)
    expect(params.sort_by).toBe('vote_average.desc')
  })

  it('maps the year to the field of each media type', () => {
    expect(discoverParams('movie', { year: 2020 }).primary_release_year).toBe(2020)
    expect(discoverParams('tv', { year: 2020 }).first_air_date_year).toBe(2020)
    expect(discoverParams('tv', { year: 2020 }).primary_release_year).toBeUndefined()
  })

  it('caps the page at 500 (TMDB limit)', () => {
    expect(discoverParams('movie', { page: 9999 }).page).toBe(500)
  })
})

describe('requests', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubEnv('VITE_TMDB_API_KEY', 'test-key')
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
    clearGenreCache()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  const ok = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }))

  it('sends key, language and filters, and passes the abort signal', async () => {
    fetchMock.mockReturnValue(ok({ page: 1, results: [], total_pages: 0, total_results: 0 }))
    const controller = new AbortController()
    await discover('tv', { genreId: 18, minVotes: 200 }, { language: 'pt-BR', signal: controller.signal })

    const [url, init] = fetchMock.mock.calls[0]
    const parsed = new URL(url)
    expect(parsed.pathname).toBe('/3/discover/tv')
    expect(parsed.searchParams.get('api_key')).toBe('test-key')
    expect(parsed.searchParams.get('language')).toBe('pt-BR')
    expect(parsed.searchParams.get('with_genres')).toBe('18')
    expect(parsed.searchParams.get('vote_count.gte')).toBe('200')
    expect(init.signal).toBe(controller.signal)
  })

  it('throws a readable error on HTTP failure', async () => {
    fetchMock.mockReturnValue(Promise.resolve(new Response('', { status: 401, statusText: 'Unauthorized' })))
    await expect(discover('movie')).rejects.toThrow('TMDB API error: 401 Unauthorized')
  })

  it('caches genres per media type and language, and forgets failures', async () => {
    fetchMock.mockReturnValueOnce(Promise.reject(new Error('offline')))
    await expect(getGenres('movie', { language: 'en-US' })).rejects.toThrow('offline')

    fetchMock.mockImplementation(() => ok({ genres: [{ id: 1, name: 'Action' }] }))
    await getGenres('movie', { language: 'en-US' })
    await getGenres('movie', { language: 'en-US' })
    await getGenres('movie', { language: 'pt-BR' })
    // 1 failure + 1 en-US + 1 pt-BR
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })
})

describe('getImageUrl', () => {
  it('returns empty for missing paths', () => {
    expect(getImageUrl(null)).toBe('')
    expect(getImageUrl('/a.jpg', 'w185')).toBe('https://image.tmdb.org/t/p/w185/a.jpg')
  })
})
