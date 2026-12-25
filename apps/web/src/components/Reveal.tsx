import { motion } from 'motion/react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { formatWhen } from '../dates'
import { photoSrc } from '../socket'
import { useGame } from '../store/game'
import Blanks from './Blanks'
import Flag from './Flag'
import Confetti from './game/Confetti'
import Frame from './game/Frame'
import StageCard from './game/StageCard'

const panel = 'rounded-3xl border-2 border-slate-700 bg-slate-800 p-3 shadow-[0_6px_0_var(--color-slate-600)] sm:p-4'
const list = 'max-h-80 space-y-1.5 overflow-y-auto overscroll-contain p-1'

export default function Reveal({ snapshot }: { snapshot: RoomSnapshot }) {
  const myId = useGame((s) => s.session?.playerId)
  const result = snapshot.result
  if (!result) return null

  const playerOf = (id: string) => snapshot.players.find((p) => p.id === id)
  const nameOf = (id: string) => playerOf(id)?.nickname ?? '???'
  const setterName = nameOf(snapshot.turn?.setterId ?? '')
  const deltas = Object.entries(result.deltas).sort((a, b) => b[1] - a[1])
  const precision = snapshot.turn?.whenPrecision
  const answer = precision ? formatWhen(result.answer, precision) : result.answer
  const iSolved = !!myId && !!snapshot.turn?.solvedIds.includes(myId)

  // the answer on the same tiles used while guessing
  const words = String(answer).split(' ').filter(Boolean)
  const letters = Array.from(words.join(''))

  return (
    <div className="space-y-4">
      {iSolved && <Confetti />}

      {result.setterTimedOut ? (
        <StageCard icon="⏰" title={`${setterName} ran out of time`} />
      ) : (
        <StageCard title="The answer was">
          <p className="sr-only">{answer}</p>
          <div aria-hidden>
            <Blanks
              lengths={words.map((w) => Array.from(w).length)}
              revealed={{ ...letters }}
              stagger={0.06}
            />
          </div>
          {result.fullPhotoUrl && (
            <Frame>
              <img src={photoSrc(result.fullPhotoUrl)} alt={result.answer} className="max-h-72 max-w-full rounded" />
            </Frame>
          )}
          {snapshot.turn?.flagCode && (
            <Frame>
              <Flag code={snapshot.turn.flagCode} size="6rem" />
            </Frame>
          )}
          {result.solvedBy.length === 0 && (
            <p className="font-display text-lg font-semibold text-slate-400">🙈 Nobody got it!</p>
          )}
        </StageCard>
      )}

      {precision && result.whenGuesses && result.whenGuesses.length > 0 && (
        <section className={panel}>
          <h3 className="mb-2 text-center text-lg font-semibold">How close?</h3>
          <ul className={list}>
            {[...result.whenGuesses]
              .sort((a, b) => b.closeness - a.closeness)
              .map((g, i) => (
                <li key={g.playerId} className="relative overflow-hidden rounded-2xl bg-slate-900 px-3 py-2 text-sm">
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 origin-left bg-brand-400/25"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: g.closeness }}
                    transition={{ delay: Math.min(i, 8) * 0.1, duration: 0.6 }}
                  />
                  <span className="relative flex justify-between gap-2">
                    <span className="min-w-0 truncate font-bold">
                      {nameOf(g.playerId)}: {formatWhen(g.date, precision)}
                    </span>
                    <span className="shrink-0 text-slate-400">{Math.round(g.closeness * 100)}% close</span>
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section className={panel}>
        <h3 className="mb-2 text-center text-lg font-semibold">Points this turn</h3>
        <ul className={list}>
          {deltas.map(([id, pts], i) => (
            <motion.li
              key={id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i, 8) * 0.1 }}
              className={`flex items-center gap-2 rounded-2xl bg-slate-900 px-3 py-1.5 ${
                id === myId ? 'ring-2 ring-brand-500' : ''
              }`}
            >
              <span className="text-xl">{playerOf(id)?.avatar}</span>
              <span className="min-w-0 flex-1 truncate font-bold">
                {nameOf(id)}
                {id === snapshot.turn?.setterId && ' ✏️'}
              </span>
              <span
                className={`rounded-full px-3 font-display font-semibold tabular-nums ${
                  pts >= 0 ? 'bg-green-400/15 text-green-400' : 'bg-red-400/15 text-red-400'
                }`}
              >
                {pts >= 0 ? '+' : ''}
                {pts}
              </span>
            </motion.li>
          ))}
        </ul>
      </section>
    </div>
  )
}