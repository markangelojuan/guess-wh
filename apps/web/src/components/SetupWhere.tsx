import { useState } from 'react'
import { useGame } from '../store/game'
import CountryPicker from './CountryPicker'
import Flag from './Flag'

export default function SetupWhere() {
  const { submitSetup } = useGame()
  const [country, setCountry] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    if (!country) return
    setBusy(true)
    const res = await submitSetup({ mode: 'WHERE', country })
    setBusy(false)
    setError(res.ok ? null : res.error)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Pick a country</h2>
      <p className="text-sm text-slate-400">
        Guessers see only its flag and the blanks. Not too hard and not too easy: if nobody
        solves it, or everybody does, you lose points.
      </p>

      <CountryPicker value={country} onChange={setCountry} />

      {country && (
        <div className="text-center">
          <Flag code={country} size="6rem" />
        </div>
      )}
      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        onClick={submit}
        disabled={busy || !country}
        className="w-full rounded-lg bg-green-600 py-2 font-semibold hover:bg-green-500 disabled:opacity-50"
      >
        {busy ? 'Sending…' : 'Start guessing'}
      </button>
    </div>
  )
}