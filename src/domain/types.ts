// The bank is modeled as a special account id, so every money movement is
// simply "from one account to another".
export const BANK = 'BANK'

export type AccountId = string

export interface Transaction {
  kind: 'transaction'
  id: string
  op: string // groups the events of one user operation (for undo)
  from: AccountId
  to: AccountId
  amount: number
  note?: string
  at: string
}

export interface LoanChange {
  kind: 'loanChange'
  id: string
  op: string // groups the events of one user operation (for undo)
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

// Bumped to 2 when loan types were added, and to 3 when events gained an `op`
// group id for undo. Incompatible older saves are rejected on load (the app
// offers a new game).
export const SCHEMA_VERSION = 3

export interface GameState {
  schemaVersion: number
  profile: GameProfile
  events: BankEvent[]
}
