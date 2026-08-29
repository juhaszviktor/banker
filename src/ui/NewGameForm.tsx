import { useState } from 'react'
import type { GameProfile } from '../domain/types'
import { newId } from '../domain/events'
import { useT } from '../i18n/LanguageProvider'

interface Props {
  onStart: (profile: GameProfile) => void
}

export function NewGameForm({ onStart }: Props) {
  const t = useT()
  const [names, setNames] = useState('')
  const [startingBalance, setStartingBalance] = useState('1000')
  const [currency, setCurrency] = useState('Ft')

  const parsedNames = names
    .split('\n')
    .map((n) => n.trim())
    .filter((n) => n.length > 0)

  const balanceValue = Number(startingBalance)
  const canStart = parsedNames.length > 0 && Number.isFinite(balanceValue)

  function submit() {
    if (!canStart) return
    onStart({
      players: parsedNames.map((name) => ({ id: newId(), name })),
      startingBalance: balanceValue,
      currencyLabel: currency.trim() || 'Ft',
    })
  }

  return (
    <form
      className="new-game"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <label>
        {t('playerNames')}
        <textarea value={names} onChange={(e) => setNames(e.target.value)} rows={4} />
      </label>
      <label>
        {t('startingBalance')}
        <input
          type="number"
          value={startingBalance}
          onChange={(e) => setStartingBalance(e.target.value)}
        />
      </label>
      <label>
        {t('currency')}
        <input value={currency} onChange={(e) => setCurrency(e.target.value)} />
      </label>
      <button type="submit" disabled={!canStart}>
        {t('start')}
      </button>
    </form>
  )
}
