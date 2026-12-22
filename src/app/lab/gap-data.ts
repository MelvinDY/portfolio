/**
 * The gap between male and female full-time employment rates in Australia, in
 * percentage points, annual average, 1978 to 2026. Same series as the line
 * chart in data/case-labour-market.ts, which stores it normalised to a 20-34
 * band; this undoes that. If the case study is refreshed, refresh this too.
 */
const NORMALISED = [
  0.617, 0.662, 0.665, 0.696, 0.685, 0.696, 0.735, 0.754, 0.786, 0.825, 0.824, 0.828, 0.826,
  0.824, 0.824, 0.815, 0.807, 0.822, 0.795, 0.804, 0.803, 0.796, 0.759, 0.749, 0.79, 0.795,
  0.755, 0.771, 0.71, 0.681, 0.682, 0.656, 0.662, 0.672, 0.671, 0.648, 0.648, 0.621, 0.566,
  0.588, 0.549, 0.499, 0.47, 0.396, 0.357, 0.259, 0.235, 0.22, 0.231,
]
export const FIRST_YEAR = 1978
export const TURN_YEAR = 2017
export const GAP = NORMALISED.map((v, i) => ({ year: FIRST_YEAR + i, points: 20 + v * 14 }))
