import { render, screen } from '@testing-library/react'
import { App } from './App'
import { LanguageProvider } from './i18n/LanguageProvider'

test('renders the app title', () => {
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )
  expect(screen.getByRole('heading', { name: 'Banker' })).toBeInTheDocument()
})
