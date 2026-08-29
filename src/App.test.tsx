import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from './App'
import { LanguageProvider } from './i18n/LanguageProvider'

function renderApp() {
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )
}

beforeEach(() => localStorage.clear())

test('renders the app title', () => {
  renderApp()
  expect(screen.getByRole('heading', { name: 'Banker' })).toBeInTheDocument()
})

test('starting a new game shows the players', async () => {
  renderApp()
  await userEvent.type(screen.getByLabelText('Player 1'), 'Alice')
  await userEvent.type(screen.getByLabelText('Player 2'), 'Bob')
  await userEvent.click(screen.getByRole('button', { name: 'Start' }))
  expect(screen.getByText('Alice')).toBeInTheDocument()
  expect(screen.getByText('Bob')).toBeInTheDocument()
})
