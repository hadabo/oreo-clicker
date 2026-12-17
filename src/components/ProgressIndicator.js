import React from 'react'
import { ACHIEVEMENTS } from '../utils/achievements'
import { formatNumber } from '../utils/formatNumber'
import Icon from './Icon'

export default function ProgressIndicator({ state, unlockedAchievements }) {
  const remaining = ACHIEVEMENTS.filter(item => !unlockedAchievements.includes(item.id))
  const next = remaining.find(item => ['first_stack', 'skyline', 'cosmos'].includes(item.id) && state.mode === 'stack') || remaining[0]
  if (!next) return <div className="progress-indicator"><Icon name="trophy" /> All achievements unlocked!</div>

  const current = next.current(state)
  return (
    <div className="progress-indicator">
      <div className="progress-header">
        <Icon name={next.icon} />
        <span>{next.name}</span>
        <span className="progress-stats">
          {formatNumber(Math.floor(current))} / {formatNumber(next.target)}
        </span>
      </div>
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${Math.min(current / next.target, 1) * 100}%` }} />
      </div>
      <div className="progress-description">{next.description}</div>
    </div>
  )
}
