import { useState } from 'react'
import type { WhenPrecision } from '@guess-wh/shared'
import { EMPTY_DATE, toDateString } from '../../../dates'
import { useGame } from '../../../store/game'
import DateSelect from '../DateSelect'
import ClueInput from './ClueInput'
import SetupLayout from './SetupLayout'
import SegmentedTabs from '../../ui/SegmentedTabs'

const PRECISIONS = [
  { value: 'year', label: 'Year' },
  { value: 'month', label: '+ Month' },
  { value: 'day', label: '+ Day' },
] as const

export default function SetupWhen() {
  const { submitSetup } = useGame()
  const [precision, setPrecision] = useState<WhenPrecision>('year')
  const [parts, setParts] = useState(EMPTY_DATE)
  const [clue, setClue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const date = toDateString(parts, precision)

  async function submit() {
    if (!date) return
    setBusy(true)
    const res = await submitSetup({ mode: 'WHEN', date, precision, clue: clue.trim() })
    setBusy(false)
    setError(res.ok ? null : res.error)
  }

  return (
    <SetupLayout title="Pick a date" subtitle="Then say what happened" ready={!!date && !!clue.trim()} busy={busy} error={error} onSubmit={submit}>
      <SegmentedTabs options={PRECISIONS} value={precision} onChange={setPrecision} />
      <DateSelect precision={precision} value={parts} onChange={setParts} />
      <ClueInput value={clue} onChange={setClue} placeholder="What happened then?" />
    </SetupLayout>
  )
}