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
  delta: number // + = take loan (debt grows), - = repay
  at: string
}

export type BankEvent = Transaction | LoanChange

export interface Player {
  id: AccountId
  name: string
}

export interface GameProfile {
  players: Player[]
  startingBalance: number
  currencyLabel: string
}

export const SCHEMA_VERSION = 1

export interface GameState {
  schemaVersion: number
  profile: GameProfile
  events: BankEvent[]
}
