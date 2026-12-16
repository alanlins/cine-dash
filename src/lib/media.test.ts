import { describe, expect, it } from 'vitest'
import { pickTrailer, releaseYear } from './media'
import type { Movie, TVShow } from '@/types'

describe('media helpers', () => {
  it('reads the year of movies and TV shows', () => {
    expect(releaseYear({ title: 'a', release_date: '1999-03-31' } as Movie)).toBe(1999)
    expect(releaseYear({ name: 'b', first_air_date: '2008-01-20' } as TVShow)).toBe(2008)
    expect(releaseYear({ title: 'c', release_date: '' } as Movie)).toBe(0)
  })

  it('prefers an official YouTube trailer', () => {
    const trailer = pickTrailer([
      { key: 'teaser', site: 'YouTube', type: 'Teaser' },
      { key: 'vimeo', site: 'Vimeo', type: 'Trailer', official: true },
      { key: 'fan', site: 'YouTube', type: 'Trailer', official: false },
      { key: 'official', site: 'YouTube', type: 'Trailer', official: true },
    ])
    expect(trailer?.key).toBe('official')
    expect(pickTrailer([])).toBeNull()
  })
})
