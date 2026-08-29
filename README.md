# Banker

A client-only, responsive web app that replaces paper bookkeeping during board
games. Tracks players' balances, loans (multiple loan types), and full
transaction history. Bilingual UI (English / Hungarian). First target game:
"Gazdálkodj okosan!".

## Requirements

- Node.js >= 18

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm test         # run the test suite once
npm run build    # type-check and build for production
```

## Architecture

- **Domain** (`src/domain`): pure TypeScript. An append-only event log
  (`Transaction`, `LoanChange`); `deriveState()` folds it into per-player
  balances and per-loan-type debts — the single source of truth.
- **Persistence** (`src/persistence`): `BankRepository` interface with a
  `LocalStorageRepository`. A backend implementation can be swapped in later
  without touching the domain or UI. `schemaVersion` guards against loading
  incompatible saved games.
- **Application** (`src/app`): the `useBank` hook turns user intent into events
  and persists them.
- **UI** (`src/ui`): responsive React components (mobile-first).
- **i18n** (`src/i18n`): lightweight dictionary + `useT()`; en/hu.

Loan types are defined per game in the profile (pre-filled, editable defaults).
A player can hold at most one active loan per type at a time.

Design docs: `docs/superpowers/specs/`. Implementation plan:
`docs/superpowers/plans/`.
