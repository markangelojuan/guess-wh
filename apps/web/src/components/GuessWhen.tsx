import { useEffect, useRef, useState } from 'react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { EMPTY_DATE, formatWhen, toDateString } from '../dates'
import { useGame } from '../store/game'
import DateSelect from './DateSelect'

export default function GuessWhen({ snapshot }: { snapshot: RoomSnapshot }) {
  const { session, feed, closeHint, submitGuess } = useGame()
  const [parts, setParts] = useState(EMPTY_DATE)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const turn = snapshot.turn!
  const precision = turn.whenPrecision ?? 'year'
  const me = session?.playerId ?? ''
  const date = toDateString(parts, precision)
  const nameOf = (id: string) => snapshot.players.find((p) => p.id === id)?.nickname ?? '???'

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [feed.length])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!date) return
    const res = await submitGuess({ date })
    setError(res.ok ? null : res.error)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl bg-slate-800 p-4 text-center">
        <p className="text-sm uppercase tracking-wide text-slate-400">WHEN was it? ({precision})</p>
        <p className="text-xl">{turn.clue}</p>
      </div>

      <div className="space-y-3 rounded-xl bg-slate-800 p-3 text-center">
        <ul ref={listRef} className="h-48 space-y-1 overflow-y-auto text-left text-sm">
          {feed.length === 0 && <li className="text-slate-500">Guesses will show up here…</li>}
          {feed.map((f) =>
            f.kind === 'correct' ? (
              <li key={f.id} className="font-semibold text-green-400">
                ✓ {nameOf(f.playerId)} guessed it!
              </li>
            ) : (
              <li key={f.id}>
                <span className="font-semibold">{nameOf(f.playerId)}:</span>{' '}
                {f.text && formatWhen(f.text, precision)}
              </li>
            ),
          )}
        </ul>

        {closeHint && <p className="font-semibold text-amber-300">So close!</p>}

        {turn.setterId === me ? (
          <p className="text-slate-400">You're the setter. Watch them guess.</p>
        ) : turn.solvedIds.includes(me) ? (
          <p className="font-semibold text-green-400">You got it! Wait for the others…</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <DateSelect precision={precision} value={parts} onChange={setParts} />
            <button
              disabled={!date}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              Guess
            </button>
          </form>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
    </div>
  )
}