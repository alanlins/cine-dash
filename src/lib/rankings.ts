import type { MediaItem, RankingItem } from '@/types'
import { MIN_VOTES_TOP_RATED } from './api'
import { mediaTitle, releaseYear } from './media'

export function toRankingItem(item: MediaItem): RankingItem {
  return {
    id: item.id,
    title: mediaTitle(item),
    rating: item.vote_average,
    voteCount: item.vote_count,
    year: releaseYear(item),
    posterPath: item.poster_path,
  }
}

/**
 * Top-rated titles with a minimum vote count, so 2 votes at 10.0 never rank #1.
 * The API is also asked for `vote_count.gte`; this keeps the rule if it ever is not.
 */
export function getTopRated(items: MediaItem[], limit: number = 20): RankingItem[] {
  return items
    .filter((item) => item.vote_count >= MIN_VOTES_TOP_RATED)
    .map(toRankingItem)
    .sort((a, b) => b.rating - a.rating || b.voteCount - a.voteCount)
    .slice(0, limit)
}

/** Most popular titles by TMDB popularity, vote count as tiebreaker. */
export function getMostPopular(items: MediaItem[], limit: number = 20): RankingItem[] {
  return [...items]
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0) || b.vote_count - a.vote_count)
    .slice(0, limit)
    .map(toRankingItem)
}

export function getGenreDistribution(
  items: MediaItem[],
  genreMap: Map<number, string>,
): Array<{ name: string; count: number }> {
  const distribution = new Map<string, number>()

  for (const item of items) {
    for (const genreId of item.genre_ids ?? []) {
      const genreName = genreMap.get(genreId)
      if (genreName) {
        distribution.set(genreName, (distribution.get(genreName) ?? 0) + 1)
      }
    }
  }

  return Array.from(distribution.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Average rating by release year; titles without votes are left out (0.0 is "no data"). */
export function getRatingByYear(items: MediaItem[]): Array<{ year: number; avgRating: number; count: number }> {
  const yearData = new Map<number, { total: number; count: number }>()

  for (const item of items) {
    const year = releaseYear(item)
    if (year <= 0 || item.vote_count === 0) continue
    const current = yearData.get(year) ?? { total: 0, count: 0 }
    yearData.set(year, { total: current.total + item.vote_average, count: current.count + 1 })
  }

  return Array.from(yearData.entries())
    .map(([year, data]) => ({
      year,
      avgRating: Math.round((data.total / data.count) * 10) / 10,
      count: data.count,
    }))
    .sort((a, b) => a.year - b.year)
}
