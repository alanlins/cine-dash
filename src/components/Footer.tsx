import { useI18n } from '@/i18n/context'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="border-t border-slate-800 px-4 py-6 text-center text-xs text-slate-500">
      <p>
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-white"
        >
          TMDB
        </a>{' '}
        · {t('footer.tmdb')}
      </p>
    </footer>
  )
}
