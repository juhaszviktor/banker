import { useBank } from './app/useBank'
import { useLang, useT } from './i18n/LanguageProvider'
import type { Lang } from './i18n/dictionaries'
import { NewGameForm } from './ui/NewGameForm'
import { PlayerCard } from './ui/PlayerCard'

export function App() {
  const t = useT()
  const { lang, setLang } = useLang()
  const bank = useBank()

  return (
    <div className="app">
      <header className="app-header">
        <h1>{t('appTitle')}</h1>
        <div className="app-header__actions">
          <label>
            {t('language')}{' '}
            <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
              <option value="en">{t('english')}</option>
              <option value="hu">{t('hungarian')}</option>
            </select>
          </label>
          {bank.state && (
            <button type="button" onClick={() => bank.reset()}>
              {t('newGame')}
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {!bank.state || !bank.derived ? (
          <>
            <p>{t('noGame')}</p>
            <NewGameForm onStart={bank.newGame} />
          </>
        ) : (
          <div className="player-grid">
            {bank.derived.players.map((p) => (
              <PlayerCard key={p.id} player={p} currencyLabel={bank.state!.profile.currencyLabel} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
