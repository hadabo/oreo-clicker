import { STAGES, stageIndex } from '../../utils/stages.js'

const BASE = { x: 0, y: 0, width: 100, depth: 100 }
const VISIBLE_LAYERS = 7

export function newTower(best = 0) {
  return { layers: [BASE], height: 0, best, over: false, reward: 0 }
}

export function validTower(tower) {
  return tower && Number.isSafeInteger(tower.height) && tower.height >= 0 &&
    Number.isSafeInteger(tower.best) && tower.best >= tower.height &&
    typeof tower.over === 'boolean' && Number.isSafeInteger(tower.reward) &&
    Array.isArray(tower.layers) && tower.layers.length === Math.min(tower.height + 1, VISIBLE_LAYERS) &&
    tower.layers.every(layer => layer &&
      ['x', 'y', 'width', 'depth'].every(key => Number.isInteger(layer[key])) &&
      layer.x >= 0 && layer.y >= 0 && layer.width > 0 && layer.depth > 0 &&
      layer.x + layer.width <= BASE.width && layer.y + layer.depth <= BASE.depth)
}

export function crossingTime(height) {
  return STAGES[stageIndex('stack', height)]?.crossing ?? 780
}

export function sweep(tower, milliseconds) {
  const top = tower.layers[tower.layers.length - 1]
  const size = tower.height % 2 ? top.depth : top.width
  const range = Math.max(32, size + 12)
  const crossing = crossingTime(tower.height)
  // A triangle wave gives constant speed in both directions.
  return Math.round(range * (1 - 2 * Math.abs((milliseconds / crossing) % 2 - 1)))
}

export function dropLayer(tower, offset) {
  if (tower.over) return tower
  const top = tower.layers[tower.layers.length - 1]
  const [axis, size] = tower.height % 2 ? ['y', 'depth'] : ['x', 'width']
  const distance = Math.abs(offset)
  if (distance >= top[size]) return { ...tower, over: true, reward: 0 }

  const perfect = distance <= 5
  const layer = perfect ? { ...top } : {
    ...top,
    [axis]: top[axis] + Math.max(0, offset),
    [size]: top[size] - distance,
  }
  // A precise landing grows a little of the lost edge back, within the base.
  if (perfect) {
    layer[size] = Math.min(100, top[size] + 6)
    layer[axis] = Math.max(0, Math.min(top[axis] - 3, 100 - layer[size]))
  }
  const height = tower.height + 1
  return {
    layers: [...tower.layers, layer].slice(-VISIBLE_LAYERS),
    height,
    best: Math.max(height, tower.best),
    over: false,
    reward: height * (perfect ? 3 : 1),
  }
}
