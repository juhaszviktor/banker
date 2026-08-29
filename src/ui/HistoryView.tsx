import type { BankEvent, LoanType, Player } from '../domain/types'
import { BANK } from '../domain/types'
import { useT } from '../i18n/LanguageProvider'

interface Props {
  events: BankEvent[]
  players: Player[]
  loanTypes: LoanType[]
  currencyLabel: string
}

export function HistoryView({ events, players, loanTypes, currencyLabel }: Props) {
  const t = useT()
  const nameOf = (id: string) =>
    id === BANK ? t('bank') : (players.find((p) => p.id === id)?.name ?? id)
  const loanTypeName = (id: string) => loanTypes.find((l) => l.id === id)?.name ?? id

  if (events.length === 0) {
    return <p className="history__empty">{t('noHistory')}</p>
  }

  // Newest first without mutating the source array.
  const ordered = [...events].reverse()

  return (
    <section className="history">
      <h2>{t('history')}</h2>
      <ul>
        {ordered.map((e) => (
          <li key={e.id}>
            {e.kind === 'transaction' ? (
              <span>
                {nameOf(e.from)} → {nameOf(e.to)}: {e.amount} {currencyLabel}
                {e.note ? ` (${e.note})` : ''}
              </span>
            ) : (
              <span>
                {nameOf(e.player)}: {e.delta >= 0 ? t('loanTaken') : t('loanRepaid')} —{' '}
                {loanTypeName(e.loanType)} {Math.abs(e.delta)} {currencyLabel}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
