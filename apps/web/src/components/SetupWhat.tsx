import { useState } from 'react'
import { LIMITS } from '@guess-wh/shared'
import { useGame } from '../store/game'

export default function SetupWhat() {
  const { turnPrivate, submitSetup } = useGame()
  const [pick, setPick] = useState(0)
  const [clue, setClue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!turnPrivate?.words) {
    return <p className="text-center text-slate-400">Loading your words…</p>
  }

  async function submit() {
    if (!clue.trim()) return
    setBusy(true)
    const res = await submitSetup({ mode: 'WHAT', wordIndex: pick, clue: clue.trim() })
    setBusy(false)
    setError(res.ok ? null : res.error)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Pick a word and write a clue</h2>

      <div className="grid gap-2 sm:grid-cols-3">
        {turnPrivate.words.map((w, i) => (
          <button
            key={w}
            onClick={() => setPick(i)}
            className={`rounded-lg px-4 py-3 text-lg font-semibold uppercase ${
              pick === i ? 'bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      <div>
        <textarea
          value={clue}
          onChange={(e) => setClue(e.target.value)}
          maxLength={LIMITS.CLUE_MAX}
          rows={3}
          placeholder="Write a clue that doesn't contain the word…"
          className="w-full rounded-lg bg-slate-800 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
        />
        <p className="text-right text-xs text-slate-500">{clue.length}/{LIMITS.CLUE_MAX}</p>
      </div>

      <p className="text-sm text-slate-400">
        Not too hard and not too easy: if nobody solves it, or everybody does, you lose points.
      </p>
      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        onClick={submit}
        disabled={busy || !clue.trim()}
        className="w-full rounded-lg bg-green-600 py-2 font-semibold hover:bg-green-500 disabled:opacity-50"
      >
        {busy ? 'Sending…' : 'Start guessing'}
      </button>
    </div>
  )
}