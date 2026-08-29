import { LocalStorageRepository } from './localStorageRepository'
import { GAME_KEY } from './repository'
import { SCHEMA_VERSION, type GameState } from '../domain/types'

// Minimal in-memory Storage stand-in for deterministic tests.
function fakeStorage(): Storage {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    key: (i) => Array.from(map.keys())[i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, v),
  }
}

const sample: GameState = {
  schemaVersion: SCHEMA_VERSION,
  profile: {
    players: [{ id: 'p1', name: 'Alice' }],
    loanTypes: [{ id: 'home', name: 'Home loan' }],
    startingBalance: 1000,
    currencyLabel: 'Ft',
  },
  events: [],
}

test('save then load round-trips the state', () => {
  const storage = fakeStorage()
  const repo = new LocalStorageRepository(storage)
  repo.save(sample)
  expect(repo.load()).toEqual(sample)
})

test('load returns null when nothing is stored', () => {
  const repo = new LocalStorageRepository(fakeStorage())
  expect(repo.load()).toBeNull()
})

test('load returns null on corrupt JSON', () => {
  const storage = fakeStorage()
  storage.setItem(GAME_KEY, '{ not valid json')
  const repo = new LocalStorageRepository(storage)
  expect(repo.load()).toBeNull()
})

test('load returns null on mismatched schema version', () => {
  const storage = fakeStorage()
  storage.setItem(GAME_KEY, JSON.stringify({ ...sample, schemaVersion: 999 }))
  const repo = new LocalStorageRepository(storage)
  expect(repo.load()).toBeNull()
})

test('load rejects an older, pre-loanTypes saved game (schema v1)', () => {
  const storage = fakeStorage()
  // A game saved before loan types existed: schema v1, profile has no loanTypes.
  storage.setItem(
    GAME_KEY,
    JSON.stringify({
      schemaVersion: 1,
      profile: { players: [{ id: 'p1', name: 'Alice' }], startingBalance: 1000, currencyLabel: 'Ft' },
      events: [],
    }),
  )
  const repo = new LocalStorageRepository(storage)
  expect(repo.load()).toBeNull()
})

test('clear removes stored state', () => {
  const storage = fakeStorage()
  const repo = new LocalStorageRepository(storage)
  repo.save(sample)
  repo.clear()
  expect(repo.load()).toBeNull()
})
