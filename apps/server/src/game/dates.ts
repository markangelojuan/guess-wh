import { WHEN, type WhenPrecision } from '@guess-wh/shared'

const PATTERN = {
  year: /^(\d{4})$/,
  month: /^(\d{4})-(\d{2})$/,
  day: /^(\d{4})-(\d{2})-(\d{2})$/,
}

// Date as a count of years, months or days. null if invalid or in the future.
export function toUnits(date: string, precision: WhenPrecision): number | null {
  const match = PATTERN[precision].exec(date)
  if (!match) return null
  const y = Number(match[1])
  const m = Number(match[2] ?? 1)
  const d = Number(match[3] ?? 1)
  const time = Date.UTC(y, m - 1, d)
  const check = new Date(time)

  if (y < WHEN.YEAR_MIN || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null

  if (precision === 'year') return y
  if (precision === 'month') return y * 12 + m - 1
  return time / 86_400_000
}
