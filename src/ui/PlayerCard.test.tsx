import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PlayerCard } from './PlayerCard'
import { LanguageProvider } from '../i18n/LanguageProvider'
import type { PlayerView } from '../domain/reducer'

function renderCard(player: PlayerView, onSelect?: (id: string) => void) {
  return render(
    <LanguageProvider>
      <PlayerCard player={player} currencyLabel="Ft" onSelect={onSelect} />
    </LanguageProvider>,
  )
}

test('shows name and balance, hides debt when zero', () => {
  renderCard({ id: 'p1', name: 'Alice', balance: 1500, debt: 0, loans: [] })
  expect(screen.getByText('Alice')).toBeInTheDocument()
  expect(screen.getByText(/1500/)).toBeInTheDocument()
  expect(screen.queryByText(/Debt/)).not.toBeInTheDocument()
})

test('shows debt when greater than zero', () => {
  renderCard({ id: 'p1', name: 'Alice', balance: 500, debt: 2000, loans: [] })
  expect(screen.getByText(/Debt/)).toBeInTheDocument()
  expect(screen.getByText(/2000/)).toBeInTheDocument()
})

test('calls onSelect with the player id when clicked', async () => {
  const onSelect = vi.fn()
  renderCard({ id: 'p1', name: 'Alice', balance: 500, debt: 0, loans: [] }, onSelect)
  await userEvent.click(screen.getByRole('button'))
  expect(onSelect).toHaveBeenCalledWith('p1')
})
