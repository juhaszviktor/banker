import type { AccountId, LoanChange, Transaction } from './types'

// Prefer crypto.randomUUID, but fall back when it is unavailable. It only
// exists in secure contexts (HTTPS or localhost), so a phone hitting a LAN
// http:// origin would otherwise crash here. IDs only need to be unique within
// a game log, not cryptographically strong.
export function newId(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') {
    return c.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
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
