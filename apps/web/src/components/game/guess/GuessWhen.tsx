import { useState, type FormEvent } from 'react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { EMPTY_DATE, formatWhen, toDateString } from '../../../dates'
import { useGame } from '../../../store/game'
import DateSelect from '../DateSelect'
import Clue from './Clue'
import GuessLayout from './GuessLayout'
import MagneticButton from '../../ui/MagneticButton'

export default function GuessWhen({ snapshot }: { snapshot: RoomSnapshot }) {
  const { feed, submitGuess } = useGame()
  const [parts, setParts] = useState(EMPTY_DATE)
  const [error, setError] = useState<string | null>(null)

  const turn = snapshot.turn!
  const precision = turn.whenPrecision ?? 'year'
  const date = toDateString(parts, precision)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!date) return
    const res = await submitGuess({ date })
    setError(res.ok ? null : res.error)
  }

  return (
    <GuessLayout
      snapshot={snapshot}
      question={`When was it? (${precision})`}
      stage={turn.clue && <Clue text={turn.clue} />}
      items={feed.map((f) => ({
        key: f.id,
        playerId: f.playerId,
        correct: f.kind === 'correct',
        text: f.kind !== 'correct' && f.text ? formatWhen(f.text, precision) : undefined,
      }))}
      error={error}
    >
      <form onSubmit={submit} className="space-y-4">
        <DateSelect precision={precision} value={parts} onChange={setParts} />
        <MagneticButton disabled={!date}>Guess</MagneticButton>
      </form>
    </GuessLayout>
  )
}