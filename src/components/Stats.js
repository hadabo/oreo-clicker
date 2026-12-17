import React from 'react'
import Icon from './Icon'
import { formatNumber } from '../utils/formatNumber'
import numeral from 'numeral'

export default function Stats({ state }) {
  const { ticks, clicks, gadgetsCount, prestige, goldenOreosCollected, maxCombo } = state
  
  const stats = [
    { icon: 'clock', label: 'Time Played', value: numeral(ticks).format('00:00:00'), type: 'time' },
    { icon: 'pointer', label: 'Lifetime taps', value: formatNumber(state.lifetimeTaps ?? clicks), type: 'clicks' },
    { icon: 'factory', label: 'Gadgets', value: formatNumber(gadgetsCount), type: 'gadgets' },
    { icon: 'trophy', label: 'Best Stack', value: state.tower.best, type: 'stack' },
  ]
  
  // Add prestige stats if available
  if (prestige && prestige.level > 0) {
    stats.push(
      { icon: 'star', label: 'Prestige Level', value: prestige.level, type: 'prestige-level' },
      { icon: 'spark', label: 'Prestige Points', value: prestige.points, type: 'prestige-points' }
    )
  }
  
  // Add combo stats if available
  if (maxCombo > 0) {
    stats.push({ icon: 'flame', label: 'Best Combo', value: formatNumber(maxCombo), type: 'combo' })
  }
  
  // Add golden oreos if collected
  if (goldenOreosCollected > 0) {
    stats.push({ icon: 'cookie', label: 'Golden Oreos', value: formatNumber(goldenOreosCollected), type: 'golden' })
  }
  
  return (
    <div>
      <h2 className="oreo-font">Statistics</h2>
      <ul className="stats-list">
        {stats.map((stat, index) => (
          <li className="stat-item" key={index}>
            <div className="stat-display">
              <i className={`stat-icon stat-${stat.type}`}>
                <Icon name={stat.icon} />
              </i>
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value">{stat.value}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
