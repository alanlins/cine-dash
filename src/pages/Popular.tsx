import { Flame } from 'lucide-react'
import { RankingPage } from '@/components/RankingPage'
import { useI18n } from '@/i18n/context'
import { getMostPopular } from '@/lib/rankings'

export function Popular() {
  const { t } = useI18n()
  return (
    <RankingPage
      title={t('popular.title')}
      subtitle={t('popular.subtitle')}
      sortBy="popularity.desc"
      rank={(items) => getMostPopular(items, items.length)}
      badge={(position) => (
        <span className="flex items-center gap-1 text-orange-500">
          #{position}
          <Flame size={20} fill="currentColor" aria-hidden />
        </span>
      )}
    />
  )
}
