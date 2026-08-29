import { BANK, type AccountId, type GameState } from './types'

export interface LoanView {
  typeId: string
  name: string
  amount: number
}

export interface PlayerView {
  id: AccountId
  name: string
  balance: number
  debt: number
  loans: LoanView[]
}

export interface DerivedState {
  players: PlayerView[]
}

// Fold the event log into per-player balances and per-loan-type debts. This is
// the single source of truth for every number shown in the UI.
export function deriveState(state: GameState): DerivedState {
  const balance = new Map<AccountId, number>()
  // player id -> (loan type id -> outstanding amount)
  const loanByPlayer = new Map<AccountId, Map<string, number>>()

  for (const player of state.profile.players) {
    balance.set(player.id, state.profile.startingBalance)
    const perType = new Map<string, number>()
    for (const lt of state.profile.loanTypes) perType.set(lt.id, 0)
    loanByPlayer.set(player.id, perType)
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
      const perType = loanByPlayer.get(event.player)
      if (perType && perType.has(event.loanType)) {
        perType.set(event.loanType, perType.get(event.loanType)! + event.delta)
      }
    }
  }

  return {
    players: state.profile.players.map((p) => {
      const perType = loanByPlayer.get(p.id)!
      const loans = state.profile.loanTypes.map((lt) => ({
        typeId: lt.id,
        name: lt.name,
        amount: perType.get(lt.id)!,
      }))
      const debt = loans.reduce((sum, l) => sum + l.amount, 0)
      return { id: p.id, name: p.name, balance: balance.get(p.id)!, debt, loans }
    }),
  }
}
