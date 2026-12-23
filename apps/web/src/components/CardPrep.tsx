import { useState } from 'react'
import { TIMERS, type RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../store/game'
import Timer from './Timer'
import CardUpload from './CardUpload'

export default function CardPrep({ snapshot }: { snapshot: RoomSnapshot }) {
  const { session, skipCard } = useGame()
  const [error, setError] = useState<string | null>(null)

  const me = snapshot.players.find((p) => p.id === session?.playerId)
  const doneCount = snapshot.players.filter((p) => p.cardDone).length

  async function skip() {
    const res = await skipCard()
    setError(res.ok ? null : res.error)
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-center text-3xl font-bold">Get ready!</h1>
      <Timer endsAt={snapshot.endsAt} totalSeconds={TIMERS.CARD_PREP_MS / 1000} />

            <div className="space-y-3">
        {!me?.cardDone && <CardUpload />}

        {me?.cardDone ? (
          <p className="rounded-xl bg-slate-800 p-4 text-green-400">
            Ready! Waiting for the others ({doneCount}/{snapshot.players.length})…
          </p>
        ) : (
          !me?.hasCard && (
            <button
              onClick={skip}
              className="w-full rounded-lg bg-slate-700 py-2 font-semibold hover:bg-slate-600"
            >
              Continue without a WHO card
            </button>
          )
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>

      <ul className="grid grid-cols-2 gap-2">
        {snapshot.players.map((p) => (
          <li key={p.id} className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2">
            <span className="text-xl">{p.avatar}</span>
            <span className="flex-1 truncate">{p.nickname}</span>
            <span>{p.cardDone ? '✓' : '…'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}