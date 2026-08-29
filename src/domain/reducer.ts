import { BANK, type AccountId, type GameState } from './types'

export interface PlayerView {
  id: AccountId
  name: string
  balance: number
  debt: number
}

export interface DerivedState {
  players: PlayerView[]
}

// Fold the event log into per-player balances and debts. This is the single
// source of truth for every number shown in the UI.
export function deriveState(state: GameState): DerivedState {
  const balance = new Map<AccountId, number>()
  const debt = new Map<AccountId, number>()

  for (const player of state.profile.players) {
    balance.set(player.id, state.profile.startingBalance)
    debt.set(player.id, 0)
  }

  for (const event of state.events) {
    if (event.kind === 'transaction') {
      if (event.from !== BANK && balance.has(event.from)) {
        balance.set(event.from, balance.get(event.from)! - event.amount)
      }
      if (event.to !== BANK && balance.has(event.to)) {
        balance.set(event.to, balance.get(event.to)! + event.amount)
      }
    } else {
      if (debt.has(event.player)) {
        debt.set(event.player, debt.get(event.player)! + event.delta)
      }
    }
  }

  return {
    players: state.profile.players.map((p) => ({
      id: p.id,
      name: p.name,
      balance: balance.get(p.id)!,
      debt: debt.get(p.id)!,
    })),
  }
}
