import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, MotionConfig } from 'motion/react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../store/game'
import Confetti from './game/Confetti'
import MagneticButton from './ui/MagneticButton'

// indexed by rank: 1st, 2nd, 3rd
const PLACES = [
  { medal: '🥇', height: 144, delay: 1.4, block: 'border-brand-700 bg-brand-500' },
  { medal: '🥈', height: 104, delay: 0.8, block: 'border-slate-600 bg-slate-700' },
  { medal: '🥉', height: 76, delay: 0.2, block: 'border-slate-600 bg-slate-700' },
]

export default function Podium({ snapshot }: { snapshot: RoomSnapshot }) {
  const navigate = useNavigate()
  const leave = useGame((s) => s.leave)
  const myId = useGame((s) => s.session?.playerId)
  const [celebrate, setCelebrate] = useState(false)

  // confetti once the winner is up
  useEffect(() => {
    const timer = setTimeout(() => setCelebrate(true), 1600)
    return () => clearTimeout(timer)
  }, [])

  const ranked = [...snapshot.players].sort((a, b) => b.score - a.score)
  const rest = ranked.slice(3)
  // visual order: 2nd, 1st, 3rd
  const order = [1, 0, 2].filter((rank) => ranked[rank])

  const winner = ranked[0]
  const tied = ranked.length > 1 && ranked[1].score === winner.score
  const headline = !celebrate || !winner
    ? 'Final results'
    : tied
      ? 'It’s a tie at the top'
      : winner.id === myId
        ? 'You win!'
        : `${winner.nickname} wins!`

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-md space-y-6 px-4 py-6 lg:max-w-xl">
        {celebrate && <Confetti />}

        <h1
          aria-live="polite"
          className="break-words text-center font-display text-4xl font-bold text-brand-500 [text-shadow:0_3px_0_var(--color-slate-600)] sm:text-5xl"
        >
          {headline}
        </h1>

        <section className="rounded-3xl border-2 border-slate-700 bg-slate-800 px-3 pt-5 shadow-[0_8px_0_var(--color-slate-600)] sm:px-6">
          <div className="flex items-end justify-center gap-2 sm:gap-3">
            {order.map((rank) => {
              const player = ranked[rank]
              const place = PLACES[rank]
              const isMe = player.id === myId

              return (
                <div key={player.id} className="flex min-w-0 max-w-36 flex-1 flex-col items-center">
                  <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.6 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', bounce: 0.5, delay: place.delay + 0.25 }}
                    className="mb-2 flex w-full flex-col items-center"
                  >
                    <span className={rank === 0 ? 'text-6xl' : 'text-4xl'}>{player.avatar}</span>
                    <span className="mt-1 max-w-full truncate font-display font-semibold">{player.nickname}</span>
                    <span className="text-sm tabular-nums text-slate-400">
                      {player.score} pts{isMe && ', you'}
                    </span>
                  </motion.div>

                  {/* the block rises from behind the floor line */}
                  <div className="w-full overflow-hidden" style={{ height: place.height }}>
                    <motion.div
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      transition={{ type: 'spring', bounce: 0.25, delay: place.delay }}
                      className={`flex h-full items-start justify-center rounded-t-2xl border-2 border-b-0 pt-3 text-3xl ${place.block}`}
                    >
                      <span role="img" aria-label={`Place ${rank + 1}`}>
                        {place.medal}
                      </span>
                    </motion.div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {rest.length > 0 && (
          <motion.ol
            start={4}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            className="space-y-2"
          >
            {rest.map((player, i) => (
              <li
                key={player.id}
                className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2 ${
                  player.id === myId
                    ? 'border-brand-500 bg-slate-800'
                    : 'border-slate-700 bg-slate-800'
                }`}
              >
                <span className="w-6 text-center tabular-nums text-slate-500">{i + 4}</span>
                <span className="text-2xl">{player.avatar}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{player.nickname}</span>
                <span className="font-bold tabular-nums">{player.score}</span>
              </li>
            ))}
          </motion.ol>
        )}

        {/* MagneticButton is a submit button, so the form handles the click */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            leave()
            navigate('/')
          }}
        >
          <MagneticButton>Back to home</MagneticButton>
        </form>
      </main>
    </MotionConfig>
  )
}