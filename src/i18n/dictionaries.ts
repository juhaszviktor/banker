export type Lang = 'en' | 'hu'

// The English dictionary is the source of truth for the set of keys.
export const en = {
  appTitle: 'Banker',
  language: 'Language',
  english: 'English',
  hungarian: 'Hungarian',
} as const

export type TranslationKey = keyof typeof en

// Hungarian must define every key the English dictionary has.
export const hu: Record<TranslationKey, string> = {
  appTitle: 'Bankár',
  language: 'Nyelv',
  english: 'Angol',
  hungarian: 'Magyar',
}

export const dictionaries: Record<Lang, Record<TranslationKey, string>> = { en, hu }
