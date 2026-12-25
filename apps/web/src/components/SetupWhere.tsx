import { useState } from 'react'
import { useGame } from '../store/game'
import CountryPicker from './CountryPicker'
import Flag from './Flag'
import Frame from './game/Frame'
import SetupLayout from './game/SetupLayout'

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
    <SetupLayout title="Pick a country" subtitle="Guessers see only its flag and the blanks" ready={!!country} busy={busy} error={error} onSubmit={submit}>
      <CountryPicker value={country} onChange={setCountry} />
      {country && (
        <Frame key={country}>
          <Flag code={country} size="6rem" />
        </Frame>
      )}
    </SetupLayout>
  )
}