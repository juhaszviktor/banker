import { useState } from 'react'
import type { PlayerView } from '../domain/reducer'
import type { Bank } from '../app/useBank'
import { useT } from '../i18n/LanguageProvider'

interface Props {
  player: PlayerView
  players: PlayerView[]
  bank: Bank
  onClose: () => void
}

export function ActionSheet({ player, players, bank, onClose }: Props) {
  const t = useT()
  const [amountText, setAmountText] = useState('')
  const [note, setNote] = useState('')
  const others = players.filter((p) => p.id !== player.id)
  const [target, setTarget] = useState(others[0]?.id ?? '')

  const amount = Number(amountText)
  const validAmount = Number.isFinite(amount) && amount > 0
  const noteValue = note.trim() ? note.trim() : undefined

  return (
    <div className="action-sheet" role="dialog" aria-label={player.name}>
      <h2>{player.name}</h2>

      <label>
        {t('amount')}
        <input
          type="number"
          value={amountText}
          onChange={(e) => setAmountText(e.target.value)}
        />
      </label>

      <label>
        {t('note')}
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>

      <div className="action-sheet__buttons">
        <button type="button" disabled={!validAmount} onClick={() => bank.credit(player.id, amount, noteValue)}>
          {t('credit')}
        </button>
        <button type="button" disabled={!validAmount} onClick={() => bank.debit(player.id, amount, noteValue)}>
          {t('debit')}
        </button>
        <button type="button" disabled={!validAmount} onClick={() => bank.takeLoan(player.id, amount)}>
          {t('takeLoan')}
        </button>
        <button type="button" disabled={!validAmount} onClick={() => bank.repayLoan(player.id, amount)}>
          {t('repayLoan')}
        </button>
      </div>

      {others.length > 0 && (
        <div className="action-sheet__transfer">
          <label>
            {t('transferTo')}
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {others.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={!validAmount || !target}
            onClick={() => bank.transfer(player.id, target, amount, noteValue)}
          >
            {t('transfer')}
          </button>
        </div>
      )}

      <button type="button" className="action-sheet__close" onClick={onClose}>
        {t('close')}
      </button>
    </div>
  )
}
