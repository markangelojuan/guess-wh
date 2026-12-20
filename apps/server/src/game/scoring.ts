import { SCORING } from '@guess-wh/shared'

export function guesserPoints(timeLeftFraction: number): number {
  const f = Math.min(1, Math.max(0, timeLeftFraction))
  return Math.round(SCORING.GUESSER_MIN + (SCORING.GUESSER_MAX - SCORING.GUESSER_MIN) * f)
}

// Too hard (nobody solves) and too easy (everybody solves) both cost the setter
export function setterPoints(solved: number, guessers: number): number {
  if (guessers <= 0) return 0
  if (solved === 0) return SCORING.SETTER_PENALTY_NOBODY_SOLVED
  // With 1-2 guessers the ratio is all-or-nothing, so skip the "too easy" band
  if (guessers < SCORING.BANDS_MIN_GUESSERS) return SCORING.SETTER_MAX

  const r = solved / guessers
  const lo = SCORING.SETTER_IDEAL_MIN
  const hi = SCORING.SETTER_IDEAL_MAX
  const max = SCORING.SETTER_MAX

  if (r < lo) return Math.round((max * r) / lo)
  if (r <= hi) return max
  return Math.round(max - ((max - SCORING.SETTER_PENALTY_TOO_EASY) * (r - hi)) / (1 - hi))
}