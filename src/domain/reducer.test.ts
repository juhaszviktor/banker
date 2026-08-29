import { deriveState } from './reducer'
import { BANK, type GameState } from './types'

function baseState(events: GameState['events']): GameState {
  return {
    schemaVersion: 1,
    profile: {
      players: [
        { id: 'p1', name: 'Alice' },
        { id: 'p2', name: 'Bob' },
      ],
      startingBalance: 1000,
      currencyLabel: 'Ft',
    },
    events,
  }
}

test('every player starts at the starting balance with no debt', () => {
  const { players } = deriveState(baseState([]))
  expect(players).toEqual([
    { id: 'p1', name: 'Alice', balance: 1000, debt: 0 },
    { id: 'p2', name: 'Bob', balance: 1000, debt: 0 },
  ])
})

test('a bank credit increases a player balance', () => {
  const { players } = deriveState(
    baseState([
      { kind: 'transaction', id: 't1', from: BANK, to: 'p1', amount: 500, at: 'x' },
    ]),
  )
  expect(players.find((p) => p.id === 'p1')!.balance).toBe(1500)
})

test('a debit to the bank decreases a player balance (negatives allowed)', () => {
  const { players } = deriveState(
    baseState([
      { kind: 'transaction', id: 't1', from: 'p1', to: BANK, amount: 1200, at: 'x' },
    ]),
  )
  expect(players.find((p) => p.id === 'p1')!.balance).toBe(-200)
})

test('a transfer moves money between two players', () => {
  const { players } = deriveState(
    baseState([
      { kind: 'transaction', id: 't1', from: 'p1', to: 'p2', amount: 300, at: 'x' },
    ]),
  )
  expect(players.find((p) => p.id === 'p1')!.balance).toBe(700)
  expect(players.find((p) => p.id === 'p2')!.balance).toBe(1300)
})

test('loan changes accumulate into debt', () => {
  const { players } = deriveState(
    baseState([
      { kind: 'loanChange', id: 'l1', player: 'p1', delta: 2000, at: 'x' },
      { kind: 'loanChange', id: 'l2', player: 'p1', delta: -500, at: 'x' },
    ]),
  )
  expect(players.find((p) => p.id === 'p1')!.debt).toBe(1500)
})
