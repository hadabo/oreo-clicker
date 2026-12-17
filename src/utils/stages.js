export const STAGES = [
  { name: 'First batch', classic: 10, stack: 3, bonus: 10, crossing: 1900 },
  { name: 'Cream valley', classic: 35, stack: 6, bonus: 35, crossing: 1700 },
  { name: 'Cocoa cliffs', classic: 80, stack: 10, bonus: 75, crossing: 1500 },
  { name: 'Sugar summit', classic: 160, stack: 15, bonus: 150, crossing: 1300 },
  { name: 'Midnight orbit', classic: 300, stack: 21, bonus: 300, crossing: 1100 },
  { name: 'Cookie cosmos', classic: 500, stack: 28, bonus: 600, crossing: 900 },
]

export function stageIndex(mode, score) {
  const next = STAGES.findIndex(stage => score < stage[mode])
  return next === -1 ? STAGES.length : next
}

export function stageScore(state) {
  return state.mode === 'stack' ? state.tower.best : state.lifetimeTaps ?? state.clicks
}

export function powerTap(taps) {
  return (taps + 1) % 20 === 0 ? 1 + stageIndex('classic', taps) : 1
}
