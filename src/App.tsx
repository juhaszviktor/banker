import { useLang, useT } from './i18n/LanguageProvider'
import type { Lang } from './i18n/dictionaries'

export function App() {
  const t = useT()
  const { lang, setLang } = useLang()
  return (
    <div className="app">
      <header className="app-header">
        <h1>{t('appTitle')}</h1>
        <label>
          {t('language')}{' '}
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="en">{t('english')}</option>
            <option value="hu">{t('hungarian')}</option>
          </select>
        </label>
      </header>
    </div>
  )
}
