const opening = [
  { name: 'First batch', classic: 10, stack: 3, bonus: 10, crossing: 1900 },
  { name: 'Cream valley', classic: 35, stack: 6, bonus: 35, crossing: 1700 },
  { name: 'Cocoa cliffs', classic: 80, stack: 10, bonus: 75, crossing: 1500 },
  { name: 'Sugar summit', classic: 160, stack: 15, bonus: 150, crossing: 1300 },
  { name: 'Midnight orbit', classic: 300, stack: 21, bonus: 300, crossing: 1100 },
  { name: 'Cookie cosmos', classic: 500, stack: 28, bonus: 600, crossing: 900, repair: 12 },
]

const waves = ['Vanilla sky', 'Fudge falls', 'Star swirl', 'Sugar rush']
const span = { classic: 200, stack: 8 }
const last = opening.at(-1)

export function stageAt(index) {
  if (index < opening.length) return opening[index]
  const step = index - opening.length
  const wave = step % waves.length
  const rush = wave === waves.length - 1
  return {
    name: `${waves[wave]} ${Math.floor(step / waves.length) + 1}`,
    classic: last.classic + (step + 1) * span.classic,
    stack: last.stack + (step + 1) * span.stack,
    bonus: (last.bonus + (step + 1) * 100) * (rush ? 2 : 1),
    crossing: 780 - wave * 40,
    repair: rush ? 30 : 12,
    rush,
  }
}

export function stageIndex(mode, score) {
  if (score < last[mode]) return opening.findIndex(stage => score < stage[mode])
  return opening.length + Math.floor((score - last[mode]) / span[mode])
}

export function clearedStage(mode, score) {
  const index = stageIndex(mode, score)
  if (!index) return
  const previous = stageAt(index - 1)
  if (previous[mode] === score) return previous
}

export function stageScore(state) {
  return state.mode === 'stack' ? state.tower.best : state.lifetimeTaps ?? state.clicks
}

export function powerCharge(taps) {
  const index = stageIndex('classic', taps)
  const interval = stageAt(index).rush ? 10 : 20
  const remaining = interval - taps % interval
  return { interval, remaining, multiplier: remaining === 1 ? index + 1 : 1 }
}
