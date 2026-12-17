// Prestige calculation utilities

/**
 * Calculate prestige points earned based on total Oreos
 * Formula: floor(sqrt(totalOreos / 1000000))
 * Requires 1M Oreos for first prestige point
 */
export function calculatePrestigePoints(totalOreos) {
  if (totalOreos < 1000000) return 0
  return Math.floor(Math.sqrt(totalOreos / 1000000))
}

/**
 * Calculate prestige multiplier from points
 * Formula: 1 + (points * 0.1)
 * Each point gives +10% to all production
 */
export function calculatePrestigeMultiplier(points) {
  return 1 + (points * 0.1)
}

export function getPrestigeInfo({ oreos, prestige }) {
  // The wallet can shrink when upgrades are bought. Banked earnings never do.
  const banked = prestige?.totalEarned ?? 0
  const earned = calculatePrestigePoints(banked)
  const total = banked + oreos
  const potential = calculatePrestigePoints(total)
  return {
    total,
    newPoints: potential - earned,
    currentMultiplier: calculatePrestigeMultiplier(earned),
    nextMultiplier: calculatePrestigeMultiplier(potential),
    required: (earned + 1) ** 2 * 1000000 - banked,
  }
}
