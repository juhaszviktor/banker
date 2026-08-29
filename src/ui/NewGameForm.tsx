import { useState } from 'react'
import type { GameProfile } from '../domain/types'
import { newId } from '../domain/events'
import { useT } from '../i18n/LanguageProvider'

interface Props {
  onStart: (profile: GameProfile) => void
}

export function NewGameForm({ onStart }: Props) {
  const t = useT()
  // Start with two empty rows; the banker adds/removes rows as needed.
  const [names, setNames] = useState<string[]>(['', ''])
  // Pre-fill editable default loan types (predefined + user-modifiable).
  const [loanTypes, setLoanTypes] = useState<string[]>(() => [
    t('defaultLoanHome'),
    t('defaultLoanCar'),
    t('defaultLoanPersonal'),
  ])
  const [startingBalance, setStartingBalance] = useState('1000')
  const [currency, setCurrency] = useState('Ft')

  const trimmedNames = names.map((n) => n.trim()).filter((n) => n.length > 0)
  const trimmedLoanTypes = loanTypes.map((n) => n.trim()).filter((n) => n.length > 0)
  const balanceValue = Number(startingBalance)
  const canStart =
    trimmedNames.length > 0 && trimmedLoanTypes.length > 0 && Number.isFinite(balanceValue)

  function updateName(index: number, value: string) {
    setNames((prev) => prev.map((n, i) => (i === index ? value : n)))
  }
  function addPlayer() {
    setNames((prev) => [...prev, ''])
  }
  function removePlayer(index: number) {
    // Keep at least one row so the form is never empty.
    setNames((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev))
  }

  function updateLoanType(index: number, value: string) {
    setLoanTypes((prev) => prev.map((n, i) => (i === index ? value : n)))
  }
  function addLoanType() {
    setLoanTypes((prev) => [...prev, ''])
  }
  function removeLoanType(index: number) {
    setLoanTypes((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev))
  }

  function submit() {
    if (!canStart) return
    onStart({
      players: trimmedNames.map((name) => ({ id: newId(), name })),
      loanTypes: trimmedLoanTypes.map((name) => ({ id: newId(), name })),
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
      <fieldset className="new-game__players">
        <legend>{t('players')}</legend>
        {names.map((name, i) => (
          <div className="new-game__player-row" key={i}>
            <input
              aria-label={`${t('player')} ${i + 1}`}
              value={name}
              onChange={(e) => updateName(i, e.target.value)}
            />
            <button
              type="button"
              className="new-game__remove"
              aria-label={`${t('remove')} ${i + 1}`}
              onClick={() => removePlayer(i)}
              disabled={names.length <= 1}
            >
              ×
            </button>
          </div>
        ))}
        <button type="button" className="new-game__add" onClick={addPlayer}>
          + {t('addPlayer')}
        </button>
      </fieldset>

      <fieldset className="new-game__loan-types">
        <legend>{t('loanTypes')}</legend>
        {loanTypes.map((name, i) => (
          <div className="new-game__loan-type-row" key={i}>
            <input
              aria-label={`${t('loanType')} ${i + 1}`}
              value={name}
              onChange={(e) => updateLoanType(i, e.target.value)}
            />
            <button
              type="button"
              className="new-game__remove"
              aria-label={`${t('remove')} ${t('loanType')} ${i + 1}`}
              onClick={() => removeLoanType(i)}
              disabled={loanTypes.length <= 1}
            >
              ×
            </button>
          </div>
        ))}
        <button type="button" className="new-game__add" onClick={addLoanType}>
          + {t('addLoanType')}
        </button>
      </fieldset>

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
