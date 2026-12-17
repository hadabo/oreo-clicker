import { crossingTime, dropLayer, newTower, sweep, validTower } from './tower'
import reducer from '../../reducer'

test('drops cut only the overhang and alternate the movement axis', () => {
  const first = dropLayer(newTower(), 25)
  expect(first.layers[1]).toEqual({ x: 25, y: 0, width: 75, depth: 100 })
  const second = dropLayer(first, -30)
  expect(second.layers[2]).toEqual({ x: 25, y: 0, width: 75, depth: 70 })
  expect(second.reward).toBe(2)
  expect(dropLayer(second, -75).over).toBe(true)
})

test('perfect hits preserve the footprint and earn triple, misses and retries keep bank and record', () => {
  const start = { mode: 'stack', tower: newTower(), oreos: 7, clicks: 0 }
  const hit = reducer(start, { type: 'DROP_LAYER', offset: sweep(start.tower, 950) })
  expect(hit.oreos).toBe(10)
  expect(hit.clicks).toBe(0)
  expect(hit.tower.layers[1]).toEqual(start.tower.layers[0])
  const miss = reducer(hit, { type: 'DROP_LAYER', offset: sweep(hit.tower, 0) })
  expect(miss.tower.over).toBe(true)
  expect(reducer(miss, { type: 'DROP_LAYER', offset: 0 }).oreos).toBe(10)
  expect(reducer(miss, { type: 'RETRY_STACK' })).toMatchObject({
    tower: { height: 0, best: 1, over: false }, oreos: 10,
  })
})

test('a long run bounds saved geometry and rejects malformed layers', () => {
  let tower = newTower()
  for (let i = 0; i < 100; i++) tower = dropLayer(tower, 0)
  expect(tower.height).toBe(100)
  expect(tower.layers).toHaveLength(7)
  expect(validTower(tower)).toBe(true)
  expect(validTower({ ...tower, layers: [] })).toBe(false)
})

test('a perfect hit repairs the moving edge without growing beyond the base', () => {
  const trimmed = dropLayer(dropLayer(newTower(), 25), -15)
  const repaired = dropLayer(trimmed, 5)
  expect(repaired.layers[3]).toEqual({ x: 19, y: 0, width: 81, depth: 85 })
  expect(repaired.reward).toBe(9)
  expect(validTower(repaired)).toBe(true)
})

test('the first stage speeds up the sweep, but a replay cannot claim its bonus twice', () => {
  const climb = state => [1, 2, 3].reduce(prev =>
    reducer(prev, { type: 'DROP_LAYER', offset: 0 }), state)
  const first = climb({ mode: 'stack', tower: newTower(), oreos: 0, messages: [] })
  expect(first.oreos).toBe(28)
  expect(crossingTime(first.tower.height)).toBeLessThan(crossingTime(2))
  const missed = reducer(first, { type: 'DROP_LAYER', offset: 101 })
  const second = climb(reducer(missed, { type: 'RETRY_STACK' }))
  expect(second.oreos).toBe(28 + 2 * 18)
  expect(second.boostLeft).toBe(2)
  expect(second.messages).toHaveLength(1)
})

test('rush clears repair both edges and reset the pace, but only a new record pays the bonus', () => {
  let tower = newTower()
  for (let i = 0; i < 58; i++) tower = dropLayer(tower, 0)
  tower = dropLayer(tower, 40)
  const start = { tower, mode: 'stack', oreos: 0 }
  const action = { type: 'DROP_LAYER', offset: -50 }
  const first = reducer(start, action)
  expect(first.oreos).toBe(2060)
  expect(first.tower.layers.at(-1)).toEqual({ x: 10, y: 0, width: 90, depth: 80 })
  expect(validTower(first.tower)).toBe(true)
  expect(crossingTime(60)).toBeGreaterThan(crossingTime(59))
  const replay = reducer({ ...start, tower: { ...tower, best: 60 } }, action)
  expect(replay.tower).toEqual(first.tower)
  expect(replay.oreos).toBe(60)
})
