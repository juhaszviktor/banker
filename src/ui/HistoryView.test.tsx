import { render, screen } from '@testing-library/react'
import { HistoryView } from './HistoryView'
import { LanguageProvider } from '../i18n/LanguageProvider'
import { BANK, type BankEvent, type LoanType, type Player } from '../domain/types'

const players: Player[] = [
  { id: 'p1', name: 'Alice' },
  { id: 'p2', name: 'Bob' },
]

const loanTypes: LoanType[] = [{ id: 'home', name: 'Home loan' }]

function renderHistory(events: BankEvent[]) {
  render(
    <LanguageProvider>
      <HistoryView events={events} players={players} loanTypes={loanTypes} currencyLabel="Ft" />
    </LanguageProvider>,
  )
}

test('shows an empty message when there are no events', () => {
  renderHistory([])
  expect(screen.getByText('No transactions yet.')).toBeInTheDocument()
})

test('renders a transaction with resolved player names, newest first', () => {
  renderHistory([
    { kind: 'transaction', id: 't1', op: 'o1', from: BANK, to: 'p1', amount: 500, at: '2026-01-01T10:00:00.000Z' },
    { kind: 'transaction', id: 't2', op: 'o2', from: 'p1', to: 'p2', amount: 200, at: '2026-01-01T11:00:00.000Z' },
  ])
  const items = screen.getAllByRole('listitem')
  // Newest (t2) first.
  expect(items[0]).toHaveTextContent('Alice')
  expect(items[0]).toHaveTextContent('Bob')
  expect(items[0]).toHaveTextContent('200')
  expect(items[1]).toHaveTextContent('Bank')
})

test('renders a loan event with its loan type name', () => {
  renderHistory([
    { kind: 'loanChange', id: 'l1', op: 'o1', player: 'p1', loanType: 'home', delta: 2000, at: '2026-01-01T10:00:00.000Z' },
  ])
  expect(screen.getByText(/Loan taken/)).toBeInTheDocument()
  expect(screen.getByText(/Home loan/)).toBeInTheDocument()
  expect(screen.getByText(/2000/)).toBeInTheDocument()
})
