import type { AccountId, LoanChange, Transaction } from './types'

// crypto.randomUUID is available in Node 18+ and modern browsers.
export function newId(): string {
  return crypto.randomUUID()
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function createTransaction(input: {
  op: string
  from: AccountId
  to: AccountId
  amount: number
  note?: string
}): Transaction {
  return {
    kind: 'transaction',
    id: newId(),
    op: input.op,
    from: input.from,
    to: input.to,
    amount: input.amount,
    note: input.note,
    at: nowIso(),
  }
}

export function createLoanChange(input: {
  op: string
  player: AccountId
  loanType: string
  delta: number
}): LoanChange {
  return {
    kind: 'loanChange',
    id: newId(),
    op: input.op,
    player: input.player,
    loanType: input.loanType,
    delta: input.delta,
    at: nowIso(),
  }
}
