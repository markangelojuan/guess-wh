import { useState } from 'react'
import { motion } from 'motion/react'
import { useGame } from '../store/game'
import ClueInput from './game/ClueInput'
import SetupLayout from './game/SetupLayout'
import StageCard from './game/StageCard'

export default function SetupWhat() {
  const { turnPrivate, submitSetup } = useGame()
  const [pick, setPick] = useState(0)
  const [clue, setClue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!turnPrivate?.words) {
    return <StageCard title="Loading your words…" />
  }

  async function submit() {
    setBusy(true)
    const res = await submitSetup({ mode: 'WHAT', wordIndex: pick, clue: clue.trim() })
    setBusy(false)
    setError(res.ok ? null : res.error)
  }

  return (
    <SetupLayout title="Pick a word" subtitle="Then write a clue for it" ready={!!clue.trim()} busy={busy} error={error} onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-3">
        {turnPrivate.words.map((w, i) => (
          <motion.button
            key={w}
            type="button"
            aria-pressed={pick === i}
            onClick={() => setPick(i)}
            animate={{ y: pick === i ? -4 : 0, rotate: pick === i ? -2 : 0 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-2xl border-2 border-b-[5px] px-3 py-4 font-display text-xl font-bold break-words uppercase ${
              pick === i ? 'border-brand-700 bg-brand-500 text-white' : 'border-slate-600 bg-slate-900'
            }`}
          >
            {w}
          </motion.button>
        ))}
      </div>
      <ClueInput value={clue} onChange={setClue} placeholder="Don't use the word itself…" />
    </SetupLayout>
  )
}