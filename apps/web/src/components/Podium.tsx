import { useNavigate } from 'react-router-dom'
import type { RoomSnapshot } from '@guess-wh/shared'
import { useGame } from '../store/game'

export default function Podium({ snapshot }: { snapshot: RoomSnapshot }) {
  const navigate = useNavigate()
  const leave = useGame((s) => s.leave)

  const ranked = [...snapshot.players].sort((a, b) => b.score - a.score)
  const top = ranked.slice(0, 3)
  const rest = ranked.slice(3)

  // Visual order: 2nd, 1st, 3rd
  const order = [top[1], top[0], top[2]].filter(Boolean)
  const heights = ['h-24', 'h-36', 'h-16']
  const medals: Record<string, string> = { [top[0]?.id]: '🥇', [top[1]?.id]: '🥈', [top[2]?.id]: '🥉' }

  return (
    <div className="mx-auto max-w-xl space-y-8 p-6">
      <h1 className="text-center text-4xl font-bold">Final results</h1>

      <div className="flex items-end justify-center gap-3">
        {order.map((p, i) => {
          const slot = top.length === 2 && i === 1 ? 0 : i
          return (
            <div key={p.id} className="flex w-28 flex-col items-center gap-1">
              <span className="text-4xl">{p.avatar}</span>
              <span className="max-w-full truncate font-semibold">{p.nickname}</span>
              <div
                className={`flex w-full items-start justify-center rounded-t-lg bg-slate-700 pt-2 text-2xl ${heights[slot]}`}
              >
                {medals[p.id]}
              </div>
              <span className="tabular-nums text-slate-300">{p.score}</span>
            </div>
          )
        })}
      </div>

      {rest.length > 0 && (
        <ul className="space-y-1">
          {rest.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 rounded-lg bg-slate-800 px-3 py-2">
              <span className="w-6 text-slate-500">{i + 4}</span>
              <span className="text-xl">{p.avatar}</span>
              <span className="flex-1 truncate">{p.nickname}</span>
              <span className="tabular-nums">{p.score}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={() => { leave(); navigate('/') }}
        className="w-full rounded-lg bg-blue-600 py-2 font-semibold hover:bg-blue-500"
      >
        Back to home
      </button>
    </div>
  )
}