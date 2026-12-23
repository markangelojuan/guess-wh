import type { WhenPrecision } from '@guess-wh/shared'

export interface DateParts { y: string; m: string; d: string }
export const EMPTY_DATE: DateParts = { y: '', m: '', d: '' }

export const daysIn = (y: string, m: string) =>
  new Date(Number(y) || 2000, Number(m) || 1, 0).getDate()

const pad = (s: string) => s.padStart(2, '0')

export function toDateString({ y, m, d }: DateParts, precision: WhenPrecision): string | null {
  if (y.length !== 4) return null
  if (precision === 'year') return y
  if (!m) return null
  if (precision === 'month') return `${y}-${pad(m)}`
  if (!d || Number(d) > daysIn(y, m)) return null
  return `${y}-${pad(m)}-${pad(d)}`
}

export function formatWhen(date: string, precision: WhenPrecision): string {
  if (precision === 'year') return date
  const [y, m, d = 1] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: precision === 'day' ? 'numeric' : undefined,
  })
}