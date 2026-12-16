import { RankingPage } from '@/components/RankingPage'
import { useI18n } from '@/i18n/context'
import { MIN_VOTES_TOP_RATED } from '@/lib/api'
import { getTopRated } from '@/lib/rankings'

export function TopRated() {
  const { t } = useI18n()
  return (
    <RankingPage
      title={t('topRated.title')}
      subtitle={t('topRated.subtitle', { min: MIN_VOTES_TOP_RATED })}
      sortBy="vote_average.desc"
      minVotes={MIN_VOTES_TOP_RATED}
      rank={(items) => getTopRated(items, items.length)}
      badge={(position) => <span className="text-primary-light">#{position}</span>}
    />
  )
}
