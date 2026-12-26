import { useState } from 'react'
import { motion, MotionConfig } from 'motion/react'
import { TIMERS, type RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../../store/game'
import Timer from '../shared/Timer'
import CardUpload from './CardUpload'
import HoldButton from '../ui/HoldButton'

const card = 'rounded-3xl border-2 border-slate-700 bg-slate-800 p-4 shadow-[0_6px_0_var(--color-slate-600)] sm:p-5'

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
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-md space-y-5 px-4 py-6 lg:max-w-4xl">
        <h1 className="text-center text-3xl font-bold">Get ready!</h1>
        <Timer endsAt={snapshot.endsAt} totalSeconds={TIMERS.CARD_PREP_MS / 1000} />

        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            {me?.cardDone ? (
              <motion.div
                role="status"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`${card} text-center`}
              >
                <p className="text-5xl">🎉</p>
                <p className="font-display text-2xl font-semibold text-green-400">Ready!</p>
                <p className="text-slate-400">Waiting for the others…</p>
              </motion.div>
            ) : (
              <>
                <CardUpload />
                {!me?.hasCard && (
                  <HoldButton
                    onConfirm={skip}
                    className="w-full border-2 border-slate-600 bg-slate-700"
                  >
                    Hold to continue without a WHO card
                  </HoldButton>
                )}
              </>
            )}
            {error && <p role="alert" className="text-center text-sm font-bold text-red-400">{error}</p>}
          </div>

          <section className={card}>
            <h2 className="mb-3 text-lg font-semibold">
              Ready ({doneCount}/{snapshot.players.length})
            </h2>
            <ul className="grid max-h-[22rem] grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2 overflow-y-auto overscroll-contain p-1">
              {snapshot.players.map((p) => (
                <li
                  key={p.id}
                  className={`flex h-12 min-w-0 items-center gap-2 rounded-2xl bg-slate-900 px-3 ${
                    p.cardDone ? 'ring-2 ring-green-400' : ''
                  }`}
                >
                  <span className="text-2xl">{p.avatar}</span>
                  <span className="min-w-0 flex-1 truncate font-bold">{p.nickname}</span>
                  <motion.span
                    key={String(p.cardDone)}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    aria-label={p.cardDone ? 'ready' : 'not ready'}
                    className="font-bold text-green-400"
                  >
                    {p.cardDone ? '✓' : '⏳'}
                  </motion.span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </MotionConfig>
  )
}