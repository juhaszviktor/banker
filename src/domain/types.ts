// The bank is modeled as a special account id, so every money movement is
// simply "from one account to another".
export const BANK = 'BANK'

export type AccountId = string

export interface Transaction {
  kind: 'transaction'
  id: string
  from: AccountId
  to: AccountId
  amount: number
  note?: string
  at: string
}

export interface LoanChange {
  kind: 'loanChange'
  id: string
  player: AccountId
  loanType: string // references a LoanType id from the profile
  delta: number // + = take loan (debt grows), - = repay
  at: string
}

export type BankEvent = Transaction | LoanChange

export interface Player {
  id: AccountId
  name: string
}

// A kind of loan defined in the profile (e.g. home loan, car loan). A player
// can hold at most one active loan per type at a time.
export interface LoanType {
  id: string
  name: string
}

export interface GameProfile {
  players: Player[]
  loanTypes: LoanType[]
  startingBalance: number
  currencyLabel: string
}

// Bumped to 2 when loan types were added to the profile; older saved games are
// no longer compatible and are rejected on load (the app offers a new game).
export const SCHEMA_VERSION = 2

export interface GameState {
  schemaVersion: number
  profile: GameProfile
  events: BankEvent[]
}
