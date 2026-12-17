import { clearedStage, powerCharge, stageAt, stageIndex } from './stages'

test.each(['classic', 'stack'])('%s milestones stay reachable and pay only at the boundary', mode => {
  for (const index of [0, 5, 6, 9, 10, 999999]) {
    const stage = stageAt(index)
    const goal = stage[mode]
    expect(stageIndex(mode, goal - 1)).toBe(index)
    expect(stageIndex(mode, goal)).toBe(index + 1)
    expect(clearedStage(mode, goal - 1)).toBeUndefined()
    expect(clearedStage(mode, goal)).toEqual(stage)
    expect(clearedStage(mode, goal + 1)).toBeUndefined()
    expect(stageAt(index + 1)[mode]).toBeGreaterThan(goal)
  }
})

test('power taps charge twice as fast only during Sugar rush', () => {
  expect(powerCharge(1099).multiplier).toBe(9)
  expect(powerCharge(1109).multiplier).toBe(10)
  expect(powerCharge(1309).multiplier).toBe(1)
  expect(powerCharge(1319).multiplier).toBe(11)
})
