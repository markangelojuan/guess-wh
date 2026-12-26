import { useState } from 'react'
import { motion } from 'motion/react'
import type { RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../../store/game'

export default function Scoreboard({ snapshot }: { snapshot: RoomSnapshot }) {
  const myId = useGame((s) => s.session?.playerId)
  const [open, setOpen] = useState(false)
  const setterId = snapshot.turn?.setterId
  const solved = new Set(snapshot.turn?.solvedIds ?? [])
  const sorted = [...snapshot.players].sort((a, b) => b.score - a.score)
  const myRank = sorted.findIndex((p) => p.id === myId)
  const me = sorted[myRank]

  return (
    <aside className="rounded-3xl border-2 border-slate-700 bg-slate-800 p-3 shadow-[0_6px_0_var(--color-slate-600)]">
      {/* phones: a one-line summary that expands */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 font-display font-semibold md:hidden"
      >
        <span>🏆 Scores</span>
        <span className="text-sm text-slate-400">
          {me && `You're #${myRank + 1} · ${me.score} pts `}
          {open ? '▲' : '▼'}
        </span>
      </button>
      <h2 className="hidden text-lg font-semibold md:block">🏆 Scores</h2>

      <motion.ul
        layoutScroll
        className={`${open ? 'block' : 'hidden'} mt-2 max-h-80 space-y-1.5 overflow-y-auto overscroll-contain p-1 md:block md:max-h-[70vh]`}
      >
        {sorted.map((p, i) => (
          <motion.li
            key={p.id}
            layout
            className={`flex items-center gap-2 rounded-2xl px-2 py-1.5 ${
              solved.has(p.id) ? 'bg-green-400/15' : 'bg-slate-900'
            } ${p.id === myId ? 'ring-2 ring-brand-500' : ''} ${p.connected ? '' : 'opacity-50'}`}
          >
            <span className="w-5 text-center text-xs font-bold text-slate-500">{i + 1}</span>
            <span className="text-xl">{p.avatar}</span>
            <span className="min-w-0 flex-1 truncate font-bold">{p.nickname}</span>
            {p.id === setterId && <span title="Setter">✏️</span>}
            {solved.has(p.id) && (
              <motion.span title="Solved" initial={{ scale: 0 }} animate={{ scale: 1 }} className="font-bold text-green-400">
                ✓
              </motion.span>
            )}
            <span className="font-display font-semibold tabular-nums">{p.score}</span>
          </motion.li>
        ))}
      </motion.ul>
    </aside>
  )
}