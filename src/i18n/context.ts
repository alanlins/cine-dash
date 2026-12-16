import { createContext, useContext } from 'react'
import type { Language } from '@/types'
import { format, messages, type MessageKey } from './messages'

export const LANGUAGE_STORAGE_KEY = 'cinedash.lang'

export interface I18nValue {
  lang: Language
  setLang: (lang: Language) => void
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  formatNumber: (n: number) => string
}

/** Saved choice first, then the browser language; anything not Portuguese gets English. */
export function detectLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (saved === 'pt-BR' || saved === 'en-US') return saved
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language : ''
  return browser.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US'
}

const fallbackNumber = new Intl.NumberFormat('en-US')

// Default lets components render outside the provider (isolated tests) in English.
export const I18nContext = createContext<I18nValue>({
  lang: 'en-US',
  setLang: () => {},
  t: (key: MessageKey, vars?: Record<string, string | number>) => format(messages['en-US'][key], vars),
  formatNumber: (n: number) => fallbackNumber.format(n),
})

export function useI18n(): I18nValue {
  return useContext(I18nContext)
}
