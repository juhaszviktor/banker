import { createLoanChange, createTransaction, newId } from './events'
import { BANK } from './types'

test('newId falls back when crypto.randomUUID is unavailable (non-secure context)', () => {
  const original = globalThis.crypto
  // Simulate a non-secure context where crypto.randomUUID is missing.
  Object.defineProperty(globalThis, 'crypto', { value: {}, configurable: true })
  try {
    const a = newId()
    const b = newId()
    expect(typeof a).toBe('string')
    expect(a.length).toBeGreaterThan(0)
    expect(a).not.toBe(b)
  } finally {
    Object.defineProperty(globalThis, 'crypto', { value: original, configurable: true })
  }
})

test('createTransaction builds a transaction event with id, op and timestamp', () => {
  const tx = createTransaction({ op: 'op1', from: BANK, to: 'p1', amount: 500, note: 'salary' })
  expect(tx.kind).toBe('transaction')
  expect(tx.op).toBe('op1')
  expect(tx.from).toBe(BANK)
  expect(tx.to).toBe('p1')
  expect(tx.amount).toBe(500)
  expect(tx.note).toBe('salary')
  expect(typeof tx.id).toBe('string')
  expect(tx.id.length).toBeGreaterThan(0)
  expect(() => new Date(tx.at).toISOString()).not.toThrow()
})

test('createTransaction gives unique ids', () => {
  const a = createTransaction({ op: 'op1', from: BANK, to: 'p1', amount: 1 })
  const b = createTransaction({ op: 'op2', from: BANK, to: 'p1', amount: 1 })
  expect(a.id).not.toBe(b.id)
})

test('createLoanChange builds a loan-change event with a loan type and op', () => {
  const lc = createLoanChange({ op: 'op1', player: 'p1', loanType: 'home', delta: 2000 })
  expect(lc.kind).toBe('loanChange')
  expect(lc.op).toBe('op1')
  expect(lc.player).toBe('p1')
  expect(lc.loanType).toBe('home')
  expect(lc.delta).toBe(2000)
  expect(typeof lc.id).toBe('string')
})
