import { useRef, useState } from 'react'
import biscuit from '../../assets/images/oreo.png'
import { useSettings } from '../../context/SettingsContext'
import { calculateComboMultiplier } from '../../utils/combo'
import { powerCharge } from '../../utils/stages'
import Icon from '../../components/Icon'
import './classic.css'

export default function Classic({ combo, taps, value, onClick }) {
  const { settings } = useSettings()
  const [bursts, setBursts] = useState([])
  const sequence = useRef(0)
  const { interval, remaining, multiplier: power } = powerCharge(taps)

  const tap = event => {
    onClick()
    if (!settings.animationsEnabled || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const burst = {
      id: ++sequence.current,
      value: Number(value.toFixed(2)),
      power: power > 1,
      left: event.detail ? event.clientX - rect.left : rect.width / 2,
      top: event.detail ? event.clientY - rect.top : rect.height / 2,
    }
    setBursts(previous => [...previous.slice(-12), burst])
  }

  return (
    <div className="classic">
      <button className={`big-biscuit ${power > 1 ? 'charged' : ''}`} onClick={tap}
        style={{ '--charge': `${100 * (interval - remaining) / interval}%` }} aria-label="Click to earn Oreo cookies">
        <img src={biscuit} className="oreo-biscuit" alt="" draggable="false" />
        {bursts.map(({ id, left, top, value, power }) => (
          <span className={`burst${power ? ' power-burst' : ''}`} key={id} aria-hidden="true" style={{ left, top }}
            onAnimationEnd={() => setBursts(items => items.filter(item => item.id !== id))}>
            +{value}
          </span>
        ))}
      </button>
      <div className="classic-hud">
        <div className="classic-hint">
          {combo >= 2 ? (
            <span className="combo" key={combo}><Icon name="flame" /> {combo} hit combo · ×{calculateComboMultiplier(combo)}</span>
          ) : 'Tap the cookie to earn Oreos'}
        </div>
        <div className="charge-info">
          <Icon name="bolt" />
          {power > 1 ? `Power tap ready · ×${power}` : `Power tap in ${remaining}`}
        </div>
      </div>
    </div>
  )
}
