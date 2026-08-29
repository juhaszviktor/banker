import { useCallback, useMemo, useState } from 'react'
import { BANK, SCHEMA_VERSION, type AccountId, type BankEvent, type GameProfile, type GameState } from '../domain/types'
import { deriveState, type DerivedState } from '../domain/reducer'
import { createLoanChange, createTransaction, newId } from '../domain/events'
import type { BankRepository } from '../persistence/repository'
import { LocalStorageRepository } from '../persistence/localStorageRepository'

const defaultRepo = new LocalStorageRepository()

export interface Bank {
  state: GameState | null
  derived: DerivedState | null
  newGame(profile: GameProfile): void
  credit(player: AccountId, amount: number, note?: string): void
  debit(player: AccountId, amount: number, note?: string): void
  transfer(from: AccountId, to: AccountId, amount: number, note?: string): void
  takeLoan(player: AccountId, loanType: string, amount: number): void
  repayLoan(player: AccountId, loanType: string, amount: number): void
  undo(): void
  reset(): void
}

export function useBank(repo: BankRepository = defaultRepo): Bank {
  const [state, setState] = useState<GameState | null>(() => repo.load())

  // Persist and update React state together. Computed from the current `state`
  // closure (not a functional updater) to avoid double-append under StrictMode.
  const commit = useCallback(
    (next: GameState) => {
      repo.save(next)
      setState(next)
    },
    [repo],
  )

  const append = useCallback(
    (...events: BankEvent[]) => {
      if (!state) return
      commit({ ...state, events: [...state.events, ...events] })
    },
    [state, commit],
  )

  const newGame = useCallback(
    (profile: GameProfile) => {
      commit({ schemaVersion: SCHEMA_VERSION, profile, events: [] })
    },
    [commit],
  )

  const credit = useCallback(
    (player: AccountId, amount: number, note?: string) =>
      append(createTransaction({ op: newId(), from: BANK, to: player, amount, note })),
    [append],
  )

  const debit = useCallback(
    (player: AccountId, amount: number, note?: string) =>
      append(createTransaction({ op: newId(), from: player, to: BANK, amount, note })),
    [append],
  )

  const transfer = useCallback(
    (from: AccountId, to: AccountId, amount: number, note?: string) =>
      append(createTransaction({ op: newId(), from, to, amount, note })),
    [append],
  )

  const takeLoan = useCallback(
    (player: AccountId, loanType: string, amount: number) => {
      // Both events share one op id so undo removes the whole operation.
      const op = newId()
      append(
        createLoanChange({ op, player, loanType, delta: amount }),
        createTransaction({ op, from: BANK, to: player, amount }),
      )
    },
    [append],
  )

  const repayLoan = useCallback(
    (player: AccountId, loanType: string, amount: number) => {
      const op = newId()
      append(
        createLoanChange({ op, player, loanType, delta: -amount }),
        createTransaction({ op, from: player, to: BANK, amount }),
      )
    },
    [append],
  )

  const undo = useCallback(() => {
    if (!state || state.events.length === 0) return
    // Drop every event belonging to the most recent operation.
    const lastOp = state.events[state.events.length - 1].op
    commit({ ...state, events: state.events.filter((e) => e.op !== lastOp) })
  }, [state, commit])

  const reset = useCallback(() => {
    repo.clear()
    setState(null)
  }, [repo])

  const derived = useMemo(() => (state ? deriveState(state) : null), [state])

  return { state, derived, newGame, credit, debit, transfer, takeLoan, repayLoan, undo, reset }
}
