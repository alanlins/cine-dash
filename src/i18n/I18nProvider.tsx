import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Language } from '@/types'
import { I18nContext, LANGUAGE_STORAGE_KEY, detectLanguage, type I18nValue } from './context'
import { format, messages, type MessageKey } from './messages'

export function I18nProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage?: Language }) {
  const [lang, setLangState] = useState<Language>(() => initialLanguage ?? detectLanguage())

  const setLang = useCallback((next: Language) => {
    setLangState(next)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      // Private mode or storage disabled: the choice just doesn't persist.
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<I18nValue>(() => {
    const dict = messages[lang]
    const numberFormat = new Intl.NumberFormat(lang)
    return {
      lang,
      setLang,
      t: (key: MessageKey, vars?: Record<string, string | number>) => format(dict[key], vars),
      formatNumber: (n: number) => numberFormat.format(n),
    }
  }, [lang, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
