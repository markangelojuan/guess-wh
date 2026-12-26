import { SCORING, type RoomSnapshot } from '@guess-wh/shared'
import HowToPlay from '../shared/HowToPlay'
import Timer from '../shared/Timer'
import { MODES } from './modes'

interface Props {
  snapshot: RoomSnapshot
  totalSeconds?: number
}

export default function TurnHeader({ snapshot, totalSeconds }: Props) {
  const turn = snapshot.turn!
  const mode = MODES[turn.mode]
  const final = turn.round === snapshot.settings.rounds

  return (
    <header className="space-y-3 rounded-3xl border-2 border-slate-700 bg-slate-800 p-3 shadow-[0_6px_0_var(--color-slate-600)] sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="shrink-0 rounded-full bg-brand-500 px-3 py-1 font-display font-semibold whitespace-nowrap text-white">
          {mode.icon} {mode.label}
        </span>
        <p className="text-center text-xs font-bold text-slate-400 sm:text-sm">
          <span className="block sm:inline">Round {turn.round}/{snapshot.settings.rounds}</span>
          <span className="hidden sm:inline"> · </span>
          <span className="block sm:inline">Turn {turn.index + 1}/{turn.totalTurns}</span>
        </p>
        <HowToPlay className="shrink-0 rounded-full border-2 border-b-4 border-slate-600 px-3 py-0.5 font-display text-sm font-semibold" />
      </div>
      {final && (
        <p className="rounded-full border-2 border-dashed border-amber-300 text-center text-sm font-bold text-amber-300">
          ⭐ Final round: guess points ×{SCORING.FINAL_ROUND_MULTIPLIER}
        </p>
      )}
      <Timer endsAt={snapshot.endsAt} totalSeconds={totalSeconds} />
    </header>
  )
}