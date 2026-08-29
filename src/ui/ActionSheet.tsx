import { useState } from 'react'
import type { PlayerView } from '../domain/reducer'
import type { Bank } from '../app/useBank'
import { useT } from '../i18n/LanguageProvider'

interface Props {
  player: PlayerView
  players: PlayerView[]
  currencyLabel: string
  bank: Bank
  onClose: () => void
}

export function ActionSheet({ player, players, currencyLabel, bank, onClose }: Props) {
  const t = useT()
  const [amountText, setAmountText] = useState('')
  const [note, setNote] = useState('')
  const others = players.filter((p) => p.id !== player.id)
  const [target, setTarget] = useState(others[0]?.id ?? '')
  const [loanTypeId, setLoanTypeId] = useState(player.loans[0]?.typeId ?? '')

  const amount = Number(amountText)
  const validAmount = Number.isFinite(amount) && amount > 0
  const noteValue = note.trim() ? note.trim() : undefined

  const selectedLoan = player.loans.find((l) => l.typeId === loanTypeId)
  const activeLoans = player.loans.filter((l) => l.amount > 0)
  // A player can hold at most one active loan per type: only allow taking when
  // that type is currently at zero, and repaying up to the outstanding amount.
  const canTakeLoan = validAmount && !!selectedLoan && selectedLoan.amount === 0
  const canRepayLoan =
    validAmount && !!selectedLoan && selectedLoan.amount > 0 && amount <= selectedLoan.amount

  return (
    <div className="action-sheet" role="dialog" aria-label={player.name}>
      <h2>{player.name}</h2>

      {activeLoans.length > 0 && (
        <ul className="action-sheet__loan-breakdown">
          {activeLoans.map((l) => (
            <li key={l.typeId}>
              {l.name}: {l.amount} {currencyLabel}
            </li>
          ))}
        </ul>
      )}

      <label>
        {t('amount')}
        <input type="number" value={amountText} onChange={(e) => setAmountText(e.target.value)} />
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
      </div>

      {player.loans.length > 0 && (
        <div className="action-sheet__loans">
          <label>
            {t('loanType')}
            <select value={loanTypeId} onChange={(e) => setLoanTypeId(e.target.value)}>
              {player.loans.map((l) => (
                <option key={l.typeId} value={l.typeId}>
                  {l.name}
                  {l.amount > 0 ? ` (${l.amount} ${currencyLabel})` : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="action-sheet__loan-buttons">
            <button
              type="button"
              disabled={!canTakeLoan}
              onClick={() => bank.takeLoan(player.id, loanTypeId, amount)}
            >
              {t('takeLoan')}
            </button>
            <button
              type="button"
              disabled={!canRepayLoan}
              onClick={() => bank.repayLoan(player.id, loanTypeId, amount)}
            >
              {t('repayLoan')}
            </button>
          </div>
        </div>
      )}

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
