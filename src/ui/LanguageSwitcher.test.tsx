import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageSwitcher } from './LanguageSwitcher'
import { LanguageProvider } from '../i18n/LanguageProvider'

beforeEach(() => localStorage.clear())

function renderSwitcher() {
  render(
    <LanguageProvider>
      <LanguageSwitcher />
    </LanguageProvider>,
  )
}

test('options are hidden until the dropdown is opened', () => {
  renderSwitcher()
  expect(screen.queryByRole('option')).not.toBeInTheDocument()
})

test('opening shows the current language as selected', async () => {
  renderSwitcher()
  // jsdom navigator.language is en-US -> English active by default.
  await userEvent.click(screen.getByRole('button', { name: 'Language' }))
  expect(screen.getByRole('option', { name: 'English' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('option', { name: 'Hungarian' })).toHaveAttribute('aria-selected', 'false')
})

test('selecting a flag switches the language, persists it, and closes the list', async () => {
  renderSwitcher()
  await userEvent.click(screen.getByRole('button', { name: 'Language' }))
  await userEvent.click(screen.getByRole('option', { name: 'Hungarian' }))
  expect(localStorage.getItem('banker:lang')).toBe('hu')
  expect(screen.queryByRole('option')).not.toBeInTheDocument()
})
