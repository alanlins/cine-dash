import { Film, Languages } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'

const LINKS: Array<{ to: string; label: MessageKey }> = [
  { to: '/', label: 'nav.dashboard' },
  { to: '/top-rated', label: 'nav.topRated' },
  { to: '/popular', label: 'nav.popular' },
  { to: '/search', label: 'nav.search' },
]

export function Header() {
  const { t, lang, setLang } = useI18n()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 text-white shadow-lg backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:py-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold transition hover:text-primary-light md:text-2xl">
          <Film size={26} aria-hidden />
          <span>CineDash</span>
        </Link>

        <button
          type="button"
          onClick={() => setLang(lang === 'pt-BR' ? 'en-US' : 'pt-BR')}
          className="ml-auto flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-sm text-slate-300 transition hover:border-primary-light hover:text-white md:order-last md:ml-0"
          aria-label={t('lang.switch')}
          title={t('lang.switch')}
        >
          <Languages size={16} aria-hidden />
          {t('lang.short')}
        </button>

        <nav
          aria-label={t('nav.main')}
          className="grid w-full grid-cols-4 gap-1 text-sm md:ml-auto md:flex md:w-auto md:gap-2 md:text-base"
        >
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap rounded px-1 py-2 text-center transition md:px-3 ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`
              }
            >
              {t(label)}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
