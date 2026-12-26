import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../../../store/game'
import GuessFeed, { type FeedItem } from './GuessFeed'
import StageCard from '../StageCard'

interface Props {
  snapshot: RoomSnapshot
  question: string
  stage: ReactNode // the only part that differs between modes
  items: FeedItem[]
  error: string | null
  children: ReactNode // the guess form
}

const banner = 'rounded-2xl px-4 py-3 text-center font-display text-lg font-semibold'

export default function GuessLayout({ snapshot, question, stage, items, error, children }: Props) {
  const { session, closeHint } = useGame()
  const turn = snapshot.turn!
  const me = session?.playerId ?? ''

  return (
    <div className="space-y-4">
      <StageCard title={question}>{stage}</StageCard>

      <section className="space-y-3 rounded-3xl border-2 border-slate-700 bg-slate-800 p-3 shadow-[0_6px_0_var(--color-slate-600)] sm:p-4">
        <GuessFeed items={items} players={snapshot.players} myId={me} />

        {closeHint && (
          <motion.p
            role="status"
            animate={{ x: [0, -8, 8, -6, 6, 0] }}
            className="text-center font-display text-lg font-semibold text-amber-300"
          >
            🔥 So close!
          </motion.p>
        )}

        {turn.setterId === me ? (
          <p className={`${banner} bg-slate-900 text-slate-400`}>You're the setter. Watch them squirm 😏</p>
        ) : turn.solvedIds.includes(me) ? (
          <motion.p initial={{ scale: 0.8 }} animate={{ scale: 1 }} className={`${banner} bg-green-400/15 text-green-400`}>
            ✓ You got it! Wait for the others…
          </motion.p>
        ) : (
          children
        )}
        {error && <p role="alert" className="text-center text-sm font-bold text-red-400">{error}</p>}
      </section>
    </div>
  )
}