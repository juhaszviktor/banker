import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { dictionaries, type Lang, type TranslationKey } from './dictionaries'

export const LANG_KEY = 'banker:lang'

// Guess the initial language from the browser, defaulting to English.
export function detectDefaultLang(): Lang {
  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(LANG_KEY) : null
  if (stored === 'en' || stored === 'hu') return stored
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en'
  return nav.startsWith('hu') ? 'hu' : 'en'
}

interface LanguageContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectDefaultLang())

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem(LANG_KEY, l)
  }, [])

  const t = useCallback((key: TranslationKey) => dictionaries[lang][key], [lang])

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

function useLanguageContext(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useT/useLang must be used within a LanguageProvider')
  return ctx
}

export function useT(): (key: TranslationKey) => string {
  return useLanguageContext().t
}

export function useLang(): { lang: Lang; setLang: (l: Lang) => void } {
  const { lang, setLang } = useLanguageContext()
  return { lang, setLang }
}
