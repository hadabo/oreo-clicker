import React, { useRef, useState } from 'react'
import biscuit from '../../assets/images/oreo.png'
import { useSettings } from '../../context/SettingsContext'
import { calculateComboMultiplier } from '../../utils/combo'
import './classic.css'

export default function Classic({ combo, value, onClick }) {
  const { settings } = useSettings()
  const [bursts, setBursts] = useState([])
  const sequence = useRef(0)

  const tap = event => {
    onClick()
    if (!settings.animationsEnabled || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const burst = {
      id: ++sequence.current,
      value: Number(value.toFixed(2)),
      left: event.detail ? event.clientX - rect.left : rect.width / 2,
      top: event.detail ? event.clientY - rect.top : rect.height / 2,
    }
    setBursts(previous => [...previous.slice(-12), burst])
  }

  return (
    <div className="classic">
      <button className="big-biscuit" onClick={tap} aria-label="Click to earn Oreo cookies">
        <img src={biscuit} className="oreo-biscuit" alt="" draggable="false" />
        {bursts.map(({ id, left, top, value }) => (
          <span className="burst" key={id} aria-hidden="true" style={{ left, top }}
            onAnimationEnd={() => setBursts(items => items.filter(item => item.id !== id))}>
            +{value}
          </span>
        ))}
      </button>
      <div className="classic-hint">
        {combo >= 2 ? (
          <span className="combo" key={combo}>{combo} hit combo · ×{calculateComboMultiplier(combo)}</span>
        ) : 'Tap the cookie to earn Oreos'}
      </div>
    </div>
  )
}
