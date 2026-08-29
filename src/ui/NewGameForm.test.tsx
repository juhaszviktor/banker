import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NewGameForm } from './NewGameForm'
import { LanguageProvider } from '../i18n/LanguageProvider'

function renderForm(onStart = vi.fn()) {
  render(
    <LanguageProvider>
      <NewGameForm onStart={onStart} />
    </LanguageProvider>,
  )
  return onStart
}

test('builds a profile from the entered names and settings', async () => {
  const onStart = renderForm()
  await userEvent.type(screen.getByLabelText('Player 1'), 'Alice')
  await userEvent.type(screen.getByLabelText('Player 2'), 'Bob')
  const balance = screen.getByLabelText(/Starting balance/)
  await userEvent.clear(balance)
  await userEvent.type(balance, '5000')
  await userEvent.click(screen.getByRole('button', { name: 'Start' }))

  expect(onStart).toHaveBeenCalledTimes(1)
  const profile = onStart.mock.calls[0][0]
  expect(profile.players.map((p: { name: string }) => p.name)).toEqual(['Alice', 'Bob'])
  expect(profile.startingBalance).toBe(5000)
  expect(profile.players[0].id).not.toBe(profile.players[1].id)
})

test('the default profile is Gazdálkodj okosan with its preset values', async () => {
  const onStart = renderForm()
  await userEvent.type(screen.getByLabelText('Player 1'), 'Alice')
  await userEvent.click(screen.getByRole('button', { name: 'Start' }))

  const profile = onStart.mock.calls[0][0]
  expect(profile.startingBalance).toBe(3000000)
  expect(profile.currencyLabel).toBe('Ft')
  expect(profile.loanTypes.map((l: { name: string }) => l.name)).toEqual(['Lakáshitel', 'Autóhitel'])
})

test('selecting the Custom profile fills its values and translated default loan types', async () => {
  const onStart = renderForm()
  await userEvent.type(screen.getByLabelText('Player 1'), 'Alice')
  await userEvent.selectOptions(screen.getByLabelText(/Game profile/), 'custom')
  await userEvent.click(screen.getByRole('button', { name: 'Start' }))

  const profile = onStart.mock.calls[0][0]
  expect(profile.startingBalance).toBe(1000)
  expect(profile.currencyLabel).toBe('Ft')
  // Custom has no preset loan types -> translated generic defaults (English in jsdom).
  expect(profile.loanTypes.map((l: { name: string }) => l.name)).toEqual([
    'Home loan',
    'Car loan',
    'Personal loan',
  ])
})

test('loan types can be edited and removed', async () => {
  const onStart = renderForm()
  await userEvent.type(screen.getByLabelText('Player 1'), 'Alice')
  // Default profile loan types: Lakáshitel / Autóhitel.
  const first = screen.getByLabelText('Loan type 1')
  await userEvent.clear(first)
  await userEvent.type(first, 'Hajóhitel')
  await userEvent.click(screen.getByRole('button', { name: 'Remove Loan type 2' }))
  await userEvent.click(screen.getByRole('button', { name: 'Start' }))

  const profile = onStart.mock.calls[0][0]
  expect(profile.loanTypes.map((l: { name: string }) => l.name)).toEqual(['Hajóhitel'])
})

test('does not start with no player names', async () => {
  const onStart = renderForm()
  await userEvent.click(screen.getByRole('button', { name: 'Start' }))
  expect(onStart).not.toHaveBeenCalled()
})
