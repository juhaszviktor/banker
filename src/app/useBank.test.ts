import { act, renderHook } from '@testing-library/react'
import { useBank } from './useBank'
import type { BankRepository } from '../persistence/repository'
import { SCHEMA_VERSION, type GameProfile, type GameState } from '../domain/types'

// In-memory repository for deterministic hook tests.
function fakeRepo(initial: GameState | null = null): BankRepository {
  let stored = initial
  return {
    load: () => stored,
    save: (s) => {
      stored = s
    },
    clear: () => {
      stored = null
    },
  }
}

const profile: GameProfile = {
  players: [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
  ],
  loanTypes: [
    { id: 'home', name: 'Home loan' },
    { id: 'car', name: 'Car loan' },
  ],
  startingBalance: 1000,
  currencyLabel: 'Ft',
}

test('newGame creates state with the given profile and no events', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  expect(result.current.state?.schemaVersion).toBe(SCHEMA_VERSION)
  expect(result.current.derived?.players.map((p) => p.balance)).toEqual([1000, 1000])
})

test('credit and debit move a player balance against the bank', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.credit('p1', 500))
  act(() => result.current.debit('p2', 200))
  const byId = Object.fromEntries(result.current.derived!.players.map((p) => [p.id, p.balance]))
  expect(byId.p1).toBe(1500)
  expect(byId.p2).toBe(800)
})

test('transfer moves money between players', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.transfer('p1', 'p2', 300))
  const byId = Object.fromEntries(result.current.derived!.players.map((p) => [p.id, p.balance]))
  expect(byId.p1).toBe(700)
  expect(byId.p2).toBe(1300)
})

test('takeLoan credits the player and grows the debt for that loan type', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.takeLoan('p1', 'home', 2000))
  const p1 = result.current.derived!.players.find((p) => p.id === 'p1')!
  expect(p1.balance).toBe(3000)
  expect(p1.debt).toBe(2000)
  expect(p1.loans.find((l) => l.typeId === 'home')!.amount).toBe(2000)
})

test('repayLoan debits the player and shrinks the debt for that loan type', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.takeLoan('p1', 'home', 2000))
  act(() => result.current.repayLoan('p1', 'home', 500))
  const p1 = result.current.derived!.players.find((p) => p.id === 'p1')!
  expect(p1.balance).toBe(2500)
  expect(p1.debt).toBe(1500)
  expect(p1.loans.find((l) => l.typeId === 'home')!.amount).toBe(1500)
})

test('state is loaded from the repository on mount', () => {
  const existing: GameState = { schemaVersion: SCHEMA_VERSION, profile, events: [] }
  const { result } = renderHook(() => useBank(fakeRepo(existing)))
  expect(result.current.state).toEqual(existing)
})

test('undo reverses the last operation', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.credit('p1', 500))
  act(() => result.current.debit('p1', 200))
  act(() => result.current.undo())
  const p1 = result.current.derived!.players.find((p) => p.id === 'p1')!
  // The debit is undone; the credit remains.
  expect(p1.balance).toBe(1500)
})

test('undo removes both events of a loan operation', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.takeLoan('p1', 'home', 2000))
  act(() => result.current.undo())
  const p1 = result.current.derived!.players.find((p) => p.id === 'p1')!
  expect(p1.balance).toBe(1000)
  expect(p1.debt).toBe(0)
  expect(result.current.state!.events).toHaveLength(0)
})

test('undo is repeatable and a no-op on an empty log', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.credit('p1', 500))
  act(() => result.current.credit('p2', 300))
  act(() => result.current.undo())
  act(() => result.current.undo())
  act(() => result.current.undo()) // extra undo does nothing
  const byId = Object.fromEntries(result.current.derived!.players.map((p) => [p.id, p.balance]))
  expect(byId.p1).toBe(1000)
  expect(byId.p2).toBe(1000)
  expect(result.current.state!.events).toHaveLength(0)
})

test('reset clears the game', () => {
  const { result } = renderHook(() => useBank(fakeRepo()))
  act(() => result.current.newGame(profile))
  act(() => result.current.reset())
  expect(result.current.state).toBeNull()
})
