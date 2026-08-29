import { createLoanChange, createTransaction } from './events'
import { BANK } from './types'

test('createTransaction builds a transaction event with id and timestamp', () => {
  const tx = createTransaction({ from: BANK, to: 'p1', amount: 500, note: 'salary' })
  expect(tx.kind).toBe('transaction')
  expect(tx.from).toBe(BANK)
  expect(tx.to).toBe('p1')
  expect(tx.amount).toBe(500)
  expect(tx.note).toBe('salary')
  expect(typeof tx.id).toBe('string')
  expect(tx.id.length).toBeGreaterThan(0)
  expect(() => new Date(tx.at).toISOString()).not.toThrow()
})

test('createTransaction gives unique ids', () => {
  const a = createTransaction({ from: BANK, to: 'p1', amount: 1 })
  const b = createTransaction({ from: BANK, to: 'p1', amount: 1 })
  expect(a.id).not.toBe(b.id)
})

test('createLoanChange builds a loan-change event with a loan type', () => {
  const lc = createLoanChange({ player: 'p1', loanType: 'home', delta: 2000 })
  expect(lc.kind).toBe('loanChange')
  expect(lc.player).toBe('p1')
  expect(lc.loanType).toBe('home')
  expect(lc.delta).toBe(2000)
  expect(typeof lc.id).toBe('string')
})
