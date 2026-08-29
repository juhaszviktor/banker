import { useState } from 'react'
import { useBank } from './app/useBank'
import { useT } from './i18n/LanguageProvider'
import { ActionSheet } from './ui/ActionSheet'
import { HistoryView } from './ui/HistoryView'
import { LanguageSwitcher } from './ui/LanguageSwitcher'
import { NewGameForm } from './ui/NewGameForm'
import { PlayerCard } from './ui/PlayerCard'

export function App() {
  const t = useT()
  const bank = useBank()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = bank.derived?.players.find((p) => p.id === selectedId) ?? null

  return (
    <div className="app">
      <header className="app-header">
        <h1>{t('appTitle')}</h1>
        <div className="app-header__actions">
          <LanguageSwitcher />
          {bank.state && (
            <>
              <button
                type="button"
                onClick={() => bank.undo()}
                disabled={bank.state.events.length === 0}
              >
                {t('undo')}
              </button>
              <button type="button" onClick={() => bank.reset()}>
                {t('newGame')}
              </button>
            </>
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
          <>
            <div className="player-grid">
              {bank.derived.players.map((p) => (
                <PlayerCard
                  key={p.id}
                  player={p}
                  currencyLabel={bank.state!.profile.currencyLabel}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
            {selected && (
              <ActionSheet
                player={selected}
                players={bank.derived.players}
                currencyLabel={bank.state.profile.currencyLabel}
                bank={bank}
                onClose={() => setSelectedId(null)}
              />
            )}
            <HistoryView
              events={bank.state.events}
              players={bank.state.profile.players}
              loanTypes={bank.state.profile.loanTypes}
              currencyLabel={bank.state.profile.currencyLabel}
            />
          </>
        )}
      </main>
    </div>
  )
}
