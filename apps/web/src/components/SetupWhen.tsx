import { useState } from 'react'
import { LIMITS, type WhenPrecision } from '@guess-wh/shared'
import { EMPTY_DATE, toDateString } from '../dates'
import { useGame } from '../store/game'
import DateSelect from './DateSelect'

export default function SetupWhen() {
  const { submitSetup } = useGame()
  const [precision, setPrecision] = useState<WhenPrecision>('year')
  const [parts, setParts] = useState(EMPTY_DATE)
  const [clue, setClue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const date = toDateString(parts, precision)

  async function submit() {
    if (!date || !clue.trim()) return
    setBusy(true)
    const res = await submitSetup({ mode: 'WHEN', date, precision, clue: clue.trim() })
    setBusy(false)
    setError(res.ok ? null : res.error)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Pick a date and write a clue</h2>
      <div className="grid grid-cols-3 gap-2">
        {(['year', 'month', 'day'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPrecision(p)}
            className={`rounded-lg py-2 font-semibold capitalize ${
              precision === p ? 'bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      <DateSelect precision={precision} value={parts} onChange={setParts} />
      <textarea
        value={clue}
        onChange={(e) => setClue(e.target.value)}
        maxLength={LIMITS.CLUE_MAX}
        rows={3}
        placeholder="What happened then?"
        className="w-full rounded-lg bg-slate-800 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        onClick={submit}
        disabled={busy || !date || !clue.trim()}
        className="w-full rounded-lg bg-green-600 py-2 font-semibold hover:bg-green-500 disabled:opacity-50"
      >
        {busy ? 'Sending…' : 'Start guessing'}
      </button>
    </div>
  )
}