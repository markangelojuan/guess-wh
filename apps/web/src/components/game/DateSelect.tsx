import type { WhenPrecision } from '@guess-wh/shared'
import { daysIn, type DateParts } from '../../dates'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

interface Props {
  precision: WhenPrecision
  value: DateParts
  onChange: (value: DateParts) => void
}

const chip = (on: boolean) =>
  `rounded-xl border-2 border-b-4 py-1.5 text-sm font-bold transition-transform active:scale-90 ${
    on ? 'border-brand-700 bg-brand-500 text-white' : 'border-slate-700 bg-slate-900'
  }`

export default function DateSelect({ precision, value, onChange }: Props) {
  // drop the day if it doesn't exist in the newly chosen month or year
  function update(patch: Partial<DateParts>) {
    const next = { ...value, ...patch }
    if (next.d && Number(next.d) > daysIn(next.y, next.m)) next.d = ''
    onChange(next)
  }

  function nudge(step: number) {
    const year = value.y ? Number(value.y) + step : new Date().getFullYear()
    update({ y: String(Math.min(9999, Math.max(1, year))) })
  }

  const stepper = 'size-12 shrink-0 rounded-full border-2 border-b-4 border-slate-600 bg-slate-800 text-2xl font-bold'

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="Previous year" onClick={() => nudge(-1)} className={stepper}>−</button>
        <input
          aria-label="Year"
          inputMode="numeric"
          placeholder="Year"
          maxLength={4}
          value={value.y}
          // typing is not clamped, so a partial year never clears the day
          onChange={(e) => onChange({ ...value, y: e.target.value.replace(/\D/g, '') })}
          className="w-32 rounded-2xl border-2 border-b-[5px] border-slate-700 bg-slate-800 py-2 text-center font-display text-2xl font-bold tabular-nums outline-none focus:border-brand-500"
        />
        <button type="button" aria-label="Next year" onClick={() => nudge(1)} className={stepper}>+</button>
      </div>

      {precision !== 'year' && (
        <div role="group" aria-label="Month" className="grid grid-cols-4 gap-1.5">
          {MONTHS.map((name, i) => {
            const on = value.m !== '' && Number(value.m) === i + 1
            return (
              <button key={name} type="button" aria-label={name} aria-pressed={on} onClick={() => update({ m: String(i + 1) })} className={chip(on)}>
                {name.slice(0, 3)}
              </button>
            )
          })}
        </div>
      )}

      {precision === 'day' && (
        <div role="group" aria-label="Day" className="grid grid-cols-7 gap-1">
          {Array.from({ length: daysIn(value.y, value.m) }, (_, i) => {
            const on = value.d !== '' && Number(value.d) === i + 1
            return (
              <button key={i} type="button" aria-pressed={on} onClick={() => update({ d: String(i + 1) })} className={chip(on)}>
                {i + 1}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}