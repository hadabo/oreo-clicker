import { useRef } from 'react'
import { formatNumber } from '../utils/formatNumber'
import Icon from './Icon'

export default function Prestige({ info, balance, onPrestige, onOpenChange }) {
  const dialog = useRef(null)
  const { newPoints, required, currentMultiplier, nextMultiplier } = info
  const reward = `+${newPoints} prestige point${newPoints === 1 ? '' : 's'}`
  return (
    <section className="prestige-card" aria-label="Prestige">
      <div className="progress-header">
        <Icon name="star" /> Prestige
        <span className="progress-stats">×{currentMultiplier.toFixed(1)} production</span>
      </div>
      {newPoints > 0 ? (
        <button className="prestige-button" onClick={() => {
          onOpenChange(true)
          dialog.current.showModal()
        }}>Prestige available · {reward}</button>
      ) : (
        <>
          <progress value={balance} max={required} aria-label="Next prestige" />
          <small>Bank {formatNumber(Math.ceil(required - balance))} more Oreos for the next point.</small>
        </>
      )}
      <dialog className="settings-panel prestige-confirm" ref={dialog}
        aria-label="Confirm prestige" onClose={() => onOpenChange(false)}>
        <h3><Icon name="star" /> {reward}</h3>
        <p>Reset your balance and gadgets for a permanent boost to taps and production.
          Keep stages, your tower and upgrades.</p>
        <strong>×{currentMultiplier.toFixed(1)} → ×{nextMultiplier.toFixed(1)}</strong>
        <div className="button-group">
          <button className="prestige-cancel" onClick={() => dialog.current.close()}>Cancel</button>
          <button className="prestige-accept" onClick={() => {
            dialog.current.close()
            onPrestige()
          }}>Prestige!</button>
        </div>
      </dialog>
    </section>
  )
}
