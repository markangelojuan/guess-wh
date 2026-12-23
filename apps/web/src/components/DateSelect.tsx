import type { WhenPrecision } from '@guess-wh/shared'
import { daysIn, type DateParts } from '../dates'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']
const field = 'rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-700'

interface Props {
  precision: WhenPrecision
  value: DateParts
  onChange: (value: DateParts) => void
}

export default function DateSelect({ precision, value, onChange }: Props) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {precision === 'day' && (
        <select className={field} value={value.d} onChange={(e) => onChange({ ...value, d: e.target.value })}>
          <option value="">Day</option>
          {Array.from({ length: daysIn(value.y, value.m) }, (_, i) => (
            <option key={i} value={i + 1}>{i + 1}</option>
          ))}
        </select>
      )}
      {precision !== 'year' && (
        <select className={field} value={value.m} onChange={(e) => onChange({ ...value, m: e.target.value })}>
          <option value="">Month</option>
          {MONTHS.map((name, i) => (
            <option key={name} value={i + 1}>{name}</option>
          ))}
        </select>
      )}
      <input
        className={`${field} w-28`}
        inputMode="numeric"
        placeholder="Year"
        maxLength={4}
        value={value.y}
        onChange={(e) => onChange({ ...value, y: e.target.value.replace(/\D/g, '') })}
      />
    </div>
  )
}