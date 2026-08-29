import type { PlayerView } from '../domain/reducer'
import { useT } from '../i18n/LanguageProvider'

interface Props {
  player: PlayerView
  currencyLabel: string
  onSelect?: (id: string) => void
}

export function PlayerCard({ player, currencyLabel, onSelect }: Props) {
  const t = useT()
  return (
    <button type="button" className="player-card" onClick={() => onSelect?.(player.id)}>
      <span className="player-card__name">{player.name}</span>
      <span className="player-card__balance">
        {player.balance} {currencyLabel}
      </span>
      {player.debt > 0 && (
        <span className="player-card__debt">
          {t('debt')}: {player.debt} {currencyLabel}
        </span>
      )}
    </button>
  )
}
