const taps = state => state.lifetimeTaps ?? state.clicks
const bank = state => state.oreos
const prestige = state => state.prestige?.level ?? 0
const upgrades = state => state.prestigeUpgrades?.length ?? 0
const golden = state => state.goldenOreosCollected ?? 0
const combo = state => state.maxCombo ?? 0
const height = state => state.tower?.best ?? 0

function achievement(id, name, description, icon, current, target) {
  return { id, name, description, icon, current, target }
}

export const ACHIEVEMENTS = [
  achievement('first_click', 'First Bite', 'Click your first Oreo', 'cookie', taps, 1),
  achievement('hundred_oreos', 'Cookie Collector', 'Collect 100 Oreos', 'stack', bank, 100),
  achievement('first_gadget', 'Automation Begins', 'Buy your first gadget', 'factory', s => s.gadgetsCount, 1),
  achievement('thousand_oreos', 'Oreo Hoarder', 'Collect 1,000 Oreos', 'trophy', bank, 1000),
  achievement('speed_demon', 'Speed Demon', 'Reach 10 Oreos per second', 'bolt', s => s.speed, 10),
  achievement('click_master', 'Click Master', 'Click 500 times', 'pointer', taps, 500),
  achievement('first_prestige', 'Born Again', 'Prestige for the first time', 'star', prestige, 1),
  achievement('prestige_master', 'Prestige Master', 'Reach prestige level 5', 'spark', prestige, 5),
  achievement('first_upgrade', 'Permanent Power', 'Purchase your first prestige upgrade', 'bolt', upgrades, 1),
  achievement('upgrade_collector', 'Upgrade Collector', 'Own 5 prestige upgrades', 'gift', upgrades, 5),
  achievement('first_golden', 'Golden Touch', 'Collect your first Golden Oreo', 'cookie', golden, 1),
  achievement('golden_hunter', 'Golden Hunter', 'Collect 10 Golden Oreos', 'trophy', golden, 10),
  achievement('million_oreos', 'Oreo Millionaire', 'Collect 1,000,000 Oreos', 'crown', bank, 1000000),
  achievement('combo_starter', 'Combo Starter', 'Reach a 10 click combo', 'flame', combo, 10),
  achievement('combo_master', 'Combo Master', 'Reach a 50 click combo', 'bolt', combo, 50),
  achievement('legendary_combo', 'Legendary Clicker', 'Reach a 100 click combo', 'crown', combo, 100),
  achievement('first_stack', 'Taking Shape', 'Stack 3 wafers', 'stack', height, 3),
  achievement('skyline', 'Skyline', 'Stack 15 wafers', 'spaceship', height, 15),
  achievement('cosmos', 'Beyond Orbit', 'Stack 28 wafers', 'portal', height, 28),
]

export function checkAchievements(state, previousAchievements = []) {
  return ACHIEVEMENTS.filter(item =>
    !previousAchievements.includes(item.id) && item.current(state) >= item.target
  ).map(item => item.id)
}
