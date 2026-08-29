import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActionSheet } from './ActionSheet'
import { LanguageProvider } from '../i18n/LanguageProvider'
import type { PlayerView } from '../domain/reducer'
import type { Bank } from '../app/useBank'

function playersWith(p1Loans: PlayerView['loans']): PlayerView[] {
  return [
    { id: 'p1', name: 'Alice', balance: 1000, debt: 0, loans: p1Loans },
    {
      id: 'p2',
      name: 'Bob',
      balance: 1000,
      debt: 0,
      loans: [{ typeId: 'home', name: 'Home loan', amount: 0 }],
    },
  ]
}

const freshLoans: PlayerView['loans'] = [
  { typeId: 'home', name: 'Home loan', amount: 0 },
  { typeId: 'car', name: 'Car loan', amount: 0 },
]

function makeBank(): Bank {
  return {
    state: null,
    derived: null,
    newGame: vi.fn(),
    credit: vi.fn(),
    debit: vi.fn(),
    transfer: vi.fn(),
    takeLoan: vi.fn(),
    repayLoan: vi.fn(),
    undo: vi.fn(),
    reset: vi.fn(),
  }
}

function renderSheet(bank: Bank, players: PlayerView[], onClose = vi.fn()) {
  render(
    <LanguageProvider>
      <ActionSheet
        player={players[0]}
        players={players}
        currencyLabel="Ft"
        bank={bank}
        onClose={onClose}
      />
    </LanguageProvider>,
  )
}

test('credit calls bank.credit with the player and amount', async () => {
  const bank = makeBank()
  renderSheet(bank, playersWith(freshLoans))
  await userEvent.type(screen.getByLabelText(/Amount/), '500')
  await userEvent.click(screen.getByRole('button', { name: 'Credit' }))
  expect(bank.credit).toHaveBeenCalledWith('p1', 500, undefined)
})

test('action buttons are disabled for a non-positive amount', async () => {
  const bank = makeBank()
  renderSheet(bank, playersWith(freshLoans))
  await userEvent.type(screen.getByLabelText(/Amount/), '0')
  expect(screen.getByRole('button', { name: 'Credit' })).toBeDisabled()
})

test('transfer sends money to the chosen target player', async () => {
  const bank = makeBank()
  renderSheet(bank, playersWith(freshLoans))
  await userEvent.type(screen.getByLabelText(/Amount/), '300')
  await userEvent.selectOptions(screen.getByLabelText(/Transfer to/), 'p2')
  await userEvent.click(screen.getByRole('button', { name: 'Transfer' }))
  expect(bank.transfer).toHaveBeenCalledWith('p1', 'p2', 300, undefined)
})

test('take loan calls bank.takeLoan with the selected loan type', async () => {
  const bank = makeBank()
  renderSheet(bank, playersWith(freshLoans))
  await userEvent.type(screen.getByLabelText(/Amount/), '2000')
  await userEvent.selectOptions(screen.getByLabelText(/Loan type/), 'car')
  await userEvent.click(screen.getByRole('button', { name: 'Take loan' }))
  expect(bank.takeLoan).toHaveBeenCalledWith('p1', 'car', 2000)
})

test('take loan is disabled when that loan type is already active', async () => {
  const bank = makeBank()
  renderSheet(
    bank,
    playersWith([
      { typeId: 'home', name: 'Home loan', amount: 2000 },
      { typeId: 'car', name: 'Car loan', amount: 0 },
    ]),
  )
  await userEvent.type(screen.getByLabelText(/Amount/), '500')
  // Default selected type is 'home', which already has an active loan.
  expect(screen.getByRole('button', { name: 'Take loan' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Repay loan' })).toBeEnabled()
})

test('repay loan is disabled when that loan type has no active loan', async () => {
  const bank = makeBank()
  renderSheet(bank, playersWith(freshLoans))
  await userEvent.type(screen.getByLabelText(/Amount/), '500')
  expect(screen.getByRole('button', { name: 'Repay loan' })).toBeDisabled()
})
