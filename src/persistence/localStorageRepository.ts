import { SCHEMA_VERSION, type GameState } from '../domain/types'
import { GAME_KEY, type BankRepository } from './repository'

export class LocalStorageRepository implements BankRepository {
  // Storage is injectable so tests can pass an in-memory stand-in.
  constructor(private readonly storage: Storage = localStorage) {}

  load(): GameState | null {
    const raw = this.storage.getItem(GAME_KEY)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as GameState
      // Reject data we cannot safely interpret instead of crashing.
      if (parsed?.schemaVersion !== SCHEMA_VERSION) return null
      return parsed
    } catch {
      return null
    }
  }

  save(state: GameState): void {
    this.storage.setItem(GAME_KEY, JSON.stringify(state))
  }

  clear(): void {
    this.storage.removeItem(GAME_KEY)
  }
}
