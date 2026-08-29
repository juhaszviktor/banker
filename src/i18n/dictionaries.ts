export type Lang = 'en' | 'hu'

// The English dictionary is the source of truth for the set of keys.
export const en = {
  appTitle: 'Banker',
  language: 'Language',
  english: 'English',
  hungarian: 'Hungarian',
  debt: 'Debt',
  newGame: 'New game',
  players: 'Players',
  player: 'Player',
  addPlayer: 'Add player',
  remove: 'Remove',
  startingBalance: 'Starting balance',
  currency: 'Currency label',
  start: 'Start',
  noGame: 'No game in progress. Start a new one.',
} as const

export type TranslationKey = keyof typeof en

// Hungarian must define every key the English dictionary has.
export const hu: Record<TranslationKey, string> = {
  appTitle: 'Bankár',
  language: 'Nyelv',
  english: 'Angol',
  hungarian: 'Magyar',
  debt: 'Tartozás',
  newGame: 'Új játék',
  players: 'Játékosok',
  player: 'Játékos',
  addPlayer: 'Játékos hozzáadása',
  remove: 'Törlés',
  startingBalance: 'Kezdő egyenleg',
  currency: 'Pénznem felirata',
  start: 'Indítás',
  noGame: 'Nincs folyamatban játék. Indíts egy újat.',
}

export const dictionaries: Record<Lang, Record<TranslationKey, string>> = { en, hu }
