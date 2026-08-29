# Banker — board-game banker app (design document)

**Date:** 2026-08-29
**Status:** approved design, before implementation

> This is the English version of the design. The Hungarian original is in
> `2026-08-29-banker-design.md`.

## 1. Goal and context

A simple application that replaces paper-based bookkeeping during board games:
it tracks players' bank accounts and loans. The first target game is
**"Gazdálkodj okosan!"** (a classic Hungarian economy board game), but it is
designed to be usable for other games later (extensible *game profile* concept).

**Guiding principles:**
- *The simpler the better* — few, unambiguous buttons; phone readability comes first.
- Incremental build so that **there is a tangible, viewable UI from step zero**.
- The banker knows what they are doing and why — no excessive hand-holding.
- Client-only start (no backend), but the architecture is prepared for a later
  backend and multi-user support.

## 2. Scope

**First iteration (this spec):**
- One in-progress game, automatic save (localStorage).
- One device, one banker manages all players' accounts.
- Accounts (balance), loans (debt), full transaction history.
- Manual operations (the banker triggers everything; no automatic round/interest tracking).
- Responsive UI: phone, tablet, monitor.
- Selectable language (i18n), initially **English** and **Hungarian**.

**Explicitly NOT in the first iteration (but the architecture is prepared for it):**
- Backend, multiple devices, multi-user sync.
- Multiple saved games; export/import to file.
- Automatic interest and round tracking.

## 3. Architecture and layers

Four layers with clean inward-pointing dependencies:

```
UI (React components, responsive)
        ↓ calls
Application (hooks/commands: user intent → event)
        ↓ reads/writes
Domain (event types + reducer; pure TS, no React/browser)
        ↓ persists
Persistence (Repository interface → LocalStorageRepository for now)
```

**Key principles:**
- The **Domain** layer is pure TypeScript — no React, `window`, or
  `localStorage`. Independently testable and reusable 1:1 in a future backend.
- The **Application** layer produces events from user intent and persists them
  through the `Repository`. React accesses it via a `useBank()` hook.
- The **Repository** is an interface (see section 5); localStorage implementation
  for now, an HTTP implementation later with the same contract — the domain and
  UI stay unchanged.
- **Single source of truth:** the list of events. Every displayed number is
  computed from it (no "shadow balance" stored in the UI).

## 4. Domain model

**Core idea:** every money movement is "money goes from A to B". The **bank** is
just an account too. This lets a single event type cover most operations.

**Event types (only two):**

```ts
type AccountId = string        // a player's id OR the "BANK"

interface Transaction {
  kind: 'transaction'
  id: string
  from: AccountId              // may be "BANK"
  to: AccountId                // may be "BANK"
  amount: number               // positive amount
  note?: string
  at: string                   // ISO timestamp
}

interface LoanChange {
  kind: 'loanChange'
  id: string
  player: AccountId
  loanType: string             // references a LoanType id from the profile
  delta: number                // + = take loan (debt grows), - = repay
  at: string
}

type BankEvent = Transaction | LoanChange
```

**Derived state (reducer, pure function):**
- A player's **balance** = starting balance + their transactions (incoming `to`
  amounts minus outgoing `from` amounts).
- A player's **per-loan-type debt** = the sum of `delta`s of their `LoanChange`s
  for that type. The **total debt** is the sum across types.
- **Taking a loan** has two effects: a `LoanChange {loanType, delta: +X}` **and**
  a `Transaction {from: 'BANK', to: player, amount: X}`. Repayment is the reverse.
- **Rule:** a player can hold at most one active loan per loan type at a time —
  taking is only allowed when that type's debt is 0 (the UI disables taking when
  an active loan of that type exists).

**Game state (persisted):**

```ts
interface GameState {
  schemaVersion: number
  profile: GameProfile
  events: BankEvent[]
}

interface LoanType {
  id: string
  name: string                 // e.g. "Home loan", "Car loan"
}

interface GameProfile {
  players: { id: AccountId; name: string }[]
  loanTypes: LoanType[]        // predefined + user-editable
  startingBalance: number
  currencyLabel: string        // e.g. "Ft"
}
```

The `GameProfile` describes the game setup. The new-game form starts with a
**game-profile (preset) selector**: each predefined profile sets the **starting
balance, currency, and loan types**. Selecting a profile only pre-fills the
fields — everything stays editable. Initial profiles: **"Gazdálkodj okosan!"**
(Ft, game-specific loan types) and **"Custom"** (generic, with translated
default loan types). The list is extensible — this is the extension point for
supporting other games later. *(User-saved profiles can come later.)*

## 5. Persistence (Repository)

```ts
interface BankRepository {
  load(): GameState | null
  save(state: GameState): void
  clear(): void
}
```

- **Now:** `LocalStorageRepository` — JSON under a single key
  (`banker:current-game`). The full state is saved after each recorded event
  (size is negligible for a board game).
- **`schemaVersion`** in the stored data for future format migration.
- **Later:** `HttpRepository` with the same 3 methods; the domain and UI do not
  change. Export/import can be built around the `load`/`save` JSON if needed.

## 6. User interface (responsive)

A single page, mobile-first, CSS Grid/Flexbox, large touch targets.

- **Phone:** vertical list; each player is a card (name, balance, debt if any).
  Tapping a card reveals the operations in a bottom sheet, with thumb-reachable buttons.
- **Tablet/monitor:** the same cards in a grid; operations in a modal or side
  panel. The transaction history in a separate tab/panel.

**Minimal operation set — 3 buttons:**

| Button | What it does | Event(s) |
|--------|--------------|----------|
| **Credit / Debit** | +/- for a player against the bank (salary, passing go, fines, interest — all of these) | `Transaction` (BANK↔player) |
| **Transfer** | one player → another player | `Transaction` (player↔player) |
| **Loan** | pick a loan type, take / repay; at most one active loan per type; per-type breakdown in the sheet | `LoanChange` + `Transaction` |

**Components:** `PlayerCard`, `ActionSheet` (forms for the 3 operations),
`NewGameForm`, `HistoryView`, `AppHeader` (new game / summary).

## 6a. Language selection (i18n)

- **Supported languages initially:** English (`en`) and Hungarian (`hu`). The
  structure is built so that another language can be added with a new dictionary.
- **Solution (lightweight, no external library):** UI strings live in a simple
  per-language dictionary (key → translated text). A `LanguageProvider` context
  and a `useT()` hook provide the translation and current language to components.
  Can be swapped for a full i18n library later if needed.
- **Storage and default:** the selected language is a **device-level setting**,
  under a separate localStorage key (`banker:lang`), not part of `GameState`. It
  can be switched anytime (flag buttons in the header — inline SVG so they render
  reliably on every platform). On first launch it
  guesses from the browser language: Hungarian → `hu`, otherwise `en`.
- **Scope:** only UI strings are translated. User-provided data (player names,
  notes) stays unchanged. The currency label comes from
  `GameProfile.currencyLabel`, not from i18n.

## 7. Error handling

- **Invalid amount:** a non-positive or non-numeric amount cannot be recorded
  (button disabled). **Negative balances are allowed** — in a board game someone
  may go "into the red"; the banker handles this, the app does not forbid it.
- **Corrupt/missing save:** on unreadable JSON or wrong `schemaVersion` the app
  does not crash — it offers to start a "New game" instead of a white screen.
- **Transfer to self / empty player list:** simple, clear prevention.
- **Undo:** every user operation stamps its events with a shared `op` id; undo
  removes the events of the most recent `op` (1 or 2) and the reducer
  recomputes. Repeatable (from the most recent operation backwards) and
  persisted with the log.

## 8. Testing

- **Domain reducer: unit tests (main focus)** — pure TS: balance computation from
  transactions, debt from `LoanChange`s, both sides of a transfer, starting
  balance, the dual effect of taking a loan. With TDD.
- **Repository: unit test** with a localStorage mock (save/load/corrupt data handling).
- **UI: a few component tests** (React Testing Library) for the critical flows
  (new game, recording a transaction); no aim for full coverage.
- **Tools:** Vitest + React Testing Library.

## 9. Incremental build order

1. **Step 0:** project scaffold (Vite + React + TS) + a list of players/balances
   from static data — an immediately viewable UI.
2. Language switcher (en/hu) + i18n foundation (`LanguageProvider`, `useT()`) —
   the step-0 strings are already translatable.
3. Start a new game (names, starting balance) + localStorage save/load.
4. Credit/Debit operation.
5. Transfer.
6. Loan (take/repay + debt display).
7. Transaction history view.
8. *(optional)* PWA installability; *(later)* undo, export/import, backend.

## 10. Technology stack

- **React + TypeScript + Vite**
- **Vitest + React Testing Library** for testing
- **i18n:** own lightweight solution (dictionary + `LanguageProvider` + `useT()`),
  no external library; en + hu.
- Styling: CSS (Grid/Flexbox), mobile-first; library choice can be refined in the
  implementation plan (e.g. plain CSS modules or a light UI kit — not mandatory).

## 11. Coding conventions

- **All comments in the source code are in English** — regardless of the UI
  language. User-facing text translations live in the i18n dictionaries (section
  6a); code comments are not localized.
