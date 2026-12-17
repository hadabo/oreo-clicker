import { BOOST_CHARGES, BOOST_DURATION, MAX_MESSAGES, OREO_CLICK_VALUE } from './constants'
import { newTower, dropLayer } from './modes/stack/tower'
import { getPrestigeInfo } from './utils/prestige'
import { applyPrestigeUpgrades } from './utils/prestigeUpgrades'
import { calculateComboMultiplier } from './utils/combo'
import { clearedStage, powerCharge } from './utils/stages'

export function clickValue(state) {
  return OREO_CLICK_VALUE * (state.prestige?.multiplier || 1) *
    applyPrestigeUpgrades(state, 'click') * calculateComboMultiplier(state.combo || 0) *
    powerCharge(state.lifetimeTaps ?? state.clicks).multiplier * (state.boostLeft ? 2 : 1)
}

function advanceBoost(state, charged) {
  if (state.boostLeft) return { boostLeft: state.boostLeft - 1 }
  if (!charged) return {}
  const boostCharge = (state.boostCharge ?? 0) + 1
  return boostCharge === BOOST_CHARGES
    ? { boostCharge: 0, boostLeft: BOOST_DURATION }
    : { boostCharge }
}

function awardStage(state, mode, score) {
  const cleared = clearedStage(mode, score)
  if (!cleared) return state
  const message = {
    type: 'success', time: 2,
    text: `${cleared.name} cleared! +${cleared.bonus} Oreos`,
  }
  return {
    ...state,
    oreos: state.oreos + cleared.bonus,
    messages: [...getMaxMessages(state.messages || [], MAX_MESSAGES), message],
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'IMPORT_SAVE':
      return action.state

    case 'SET_MODE':
      return { ...state, mode: action.mode }

    case 'DROP_LAYER': {
      if (state.mode !== 'stack' || state.tower.over) return state
      const tower = dropLayer(state.tower, action.offset)
      if (tower.over) return { ...state, tower }
      const perfect = tower.reward > tower.height
      if (state.boostLeft) tower.reward *= 2
      const next = {
        ...state, ...advanceBoost(state, perfect), tower, oreos: state.oreos + tower.reward,
      }
      return tower.best > state.tower.best ? awardStage(next, 'stack', tower.best) : next
    }

    case 'RETRY_STACK':
      return { ...state, tower: newTower(state.tower.best) }

    case 'GET_OREO': {
      const lifetimeTaps = (state.lifetimeTaps ?? state.clicks) + 1
      return awardStage({
        ...state,
        ...advanceBoost(state, powerCharge(lifetimeTaps - 1).multiplier > 1),
        lifetimeTaps,
        oreos: state.oreos + clickValue(state),
        clicks: state.clicks + 1,
        combo: (state.combo || 0) + 1,
        maxCombo: Math.max(state.maxCombo || 0, (state.combo || 0) + 1),
      }, 'classic', lifetimeTaps)
    }

    case 'BUY_GADGET': {
      const baseSpeed = oreosPerSecond(action.newGadgets)
      const buyMultiplier = state.prestige?.multiplier || 1.0
      const productionBoost = applyPrestigeUpgrades(state, 'production')
      const speed = baseSpeed * buyMultiplier * productionBoost
      return {
        ...state,
        oreos: state.oreos - action.totalCost,
        gadgetsCount: state.gadgetsCount + 1,
        gadgets: action.newGadgets,
        speed,
      }

    }
    case 'PUSH_MESSAGE': {
      const lastThreeMessages = getMaxMessages(state.messages, MAX_MESSAGES)
      return {
        ...state,
        messages: [...lastThreeMessages, action.newMessage],
      }

    }
    case 'TICK': {
      const tickMultiplier = state.prestige?.multiplier || 1.0
      const tickProductionBoost = applyPrestigeUpgrades(state, 'production')
      const oreosPerTick = oreosPerSecond(state.gadgets) * tickMultiplier * tickProductionBoost
      const newMessages = getUpdatedMessages(state.messages)
      const elapsedTime = action.payload?.elapsedTime ?? state.ticks + 1
      
      return {
        ...state,
        ticks: elapsedTime,
        speed: oreosPerTick,
        oreos: state.oreos + oreosPerTick,
        messages: newMessages,
        lastTickTime: Date.now(),
      }

    }
    case 'PRESTIGE': {
      const currentPrestige = state.prestige || { level: 0, points: 0, totalEarned: 0, multiplier: 1.0 }
      const { total, newPoints, nextMultiplier } = getPrestigeInfo(state)
      if (newPoints <= 0) return state
      
      const newPrestigeState = {
        level: currentPrestige.level + 1,
        points: currentPrestige.points + newPoints,
        totalEarned: total,
        multiplier: nextMultiplier
      }
      
      // Reset to initial state but keep prestige and trophies
      const keptUpgrades = state.prestigeUpgrades || []
      const startingOreos = applyPrestigeUpgrades({ prestigeUpgrades: keptUpgrades }, 'starting_oreos')
      const resetState = {
        loadFailed: state.loadFailed,
        mode: state.mode,
        tower: state.tower,
        lifetimeTaps: state.lifetimeTaps ?? state.clicks,
        oreos: startingOreos,
        clicks: 0,
        gadgetsCount: 0,
        speed: 0,
        ticks: 0,
        gadgets: action.payload.initialGadgets,
        messages: [{
          type: 'info',
          text: `Prestiged! Now at ${newPrestigeState.multiplier.toFixed(1)}x multiplier!`,
          time: 10
        }],
        prestige: newPrestigeState,
        prestigeUpgrades: keptUpgrades,
        goldenOreosCollected: state.goldenOreosCollected || 0,
        combo: 0,
        boostCharge: state.boostCharge ?? 0,
        boostLeft: state.boostLeft ?? 0,
        maxCombo: state.maxCombo || 0,
        trophies: state.trophies,
        autoSaveTimeout: state.autoSaveTimeout
      }
      
      return resetState

    }
    case 'BUY_PRESTIGE_UPGRADE': {
      const currentPoints = state.prestige?.points || 0
      const upgrade = action.payload.upgrade
      const alreadyOwned = (state.prestigeUpgrades || []).includes(upgrade.id)
      
      if (alreadyOwned || currentPoints < upgrade.cost) return state
      
      const updatedPrestige = {
        ...state.prestige,
        points: currentPoints - upgrade.cost
      }
      
      const updatedUpgrades = [...(state.prestigeUpgrades || []), upgrade.id]
      
      const stateWithUpgrade = {
        ...state,
        prestige: updatedPrestige,
        prestigeUpgrades: updatedUpgrades,
        messages: [...state.messages, {
          type: 'success',
          text: `Purchased ${upgrade.name}!`,
          time: 5
        }]
      }
      
      return stateWithUpgrade

    }
    case 'COLLECT_GOLDEN_OREO': {
      const goldenBonus = action.payload.bonus
      const stateWithBonus = {
        ...state,
        oreos: state.oreos + goldenBonus,
        goldenOreosCollected: (state.goldenOreosCollected || 0) + 1,
        messages: [...state.messages, {
          type: 'success',
          text: `Golden Oreo! +${goldenBonus} Oreos!`,
          time: 5
        }]
      }
      
      return stateWithBonus

    }
    case 'BREAK_COMBO':
      return {
        ...state,
        combo: 0,
        maxCombo: Math.max(state.maxCombo || 0, state.combo || 0)
      }

    default:
      return state
  }
}

// Helper functions moved outside the reducer for better code organization
function getMaxMessages(messages, max) {
  if (messages.length >= max) {
    return [...messages.slice(1)]; // Create a new array without the first element
  }
  return [...messages]; // Return a copy of the array
}

function getUpdatedMessages(messages) {
  if (messages.length === 0) return [];
  
  return messages
    .map(message => ({
      ...message,
      time: message.time - 1
    }))
    .filter(message => message.time >= 0);
}

function oreosPerSecond(gadgets) {
  return gadgets.reduce((accumulator, currentValue) => {
    return accumulator + (currentValue.speed * currentValue.count);
  }, 0);
}

export default reducer
