import type { GameState } from '../domain/types'

// Storage key for the single in-progress game.
export const GAME_KEY = 'banker:current-game'

// Persistence contract. A future HttpRepository can implement the same shape
// without changing the domain or UI.
export interface BankRepository {
  load(): GameState | null
  save(state: GameState): void
  clear(): void
}
