import type { TranslationKey } from '../i18n/dictionaries'

// A selectable starting template for a new game. It only pre-fills the form;
// every value stays editable before starting.
export interface GamePreset {
  id: string
  // A literal display name (proper noun) OR a translation key — exactly one.
  name?: string
  nameKey?: TranslationKey
  startingBalance: number
  currencyLabel: string
  // Loan type names for this game. When omitted, the form uses the translated
  // generic defaults instead.
  loanTypes?: string[]
}

export const GAME_PRESETS: GamePreset[] = [
  {
    id: 'gazdalkodj',
    name: 'Gazdálkodj okosan!',
    startingBalance: 3000000,
    currencyLabel: 'Ft',
    loanTypes: ['Lakáshitel', 'Autóhitel'],
  },
  {
    id: 'custom',
    nameKey: 'custom',
    startingBalance: 1000,
    currencyLabel: 'Ft',
  },
]
