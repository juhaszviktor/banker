import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageProvider, useT, useLang } from './LanguageProvider'

function Probe() {
  const t = useT()
  const { lang, setLang } = useLang()
  return (
    <div>
      <span data-testid="title">{t('appTitle')}</span>
      <span data-testid="lang">{lang}</span>
      <button onClick={() => setLang('hu')}>hu</button>
    </div>
  )
}

beforeEach(() => localStorage.clear())

test('provides translations and switches language', async () => {
  render(
    <LanguageProvider>
      <Probe />
    </LanguageProvider>,
  )
  // Default (jsdom navigator.language is en-US) -> English.
  expect(screen.getByTestId('title')).toHaveTextContent('Banker')
  expect(screen.getByTestId('lang')).toHaveTextContent('en')

  await userEvent.click(screen.getByRole('button', { name: 'hu' }))
  expect(screen.getByTestId('title')).toHaveTextContent('Bankár')
  expect(localStorage.getItem('banker:lang')).toBe('hu')
})
