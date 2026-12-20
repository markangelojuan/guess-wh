import type { RoomSnapshot } from '@guess-wh/shared'

export default function Scoreboard({ snapshot }: { snapshot: RoomSnapshot }) {
  const setterId = snapshot.turn?.setterId
  const solved = new Set(snapshot.turn?.solvedIds ?? [])
  const sorted = [...snapshot.players].sort((a, b) => b.score - a.score)

  return (
    <aside className="rounded-xl bg-slate-800 p-3">
      <h2 className="mb-2 font-semibold">Scores</h2>
      <ul className="max-h-[70vh] space-y-1 overflow-y-auto">
        {sorted.map((p) => (
          <li
            key={p.id}
            className={`flex items-center gap-2 rounded px-2 py-1 ${
              solved.has(p.id) ? 'bg-green-900/40' : 'bg-slate-900'
            } ${p.connected ? '' : 'opacity-50'}`}
          >
            <span className="text-xl">{p.avatar}</span>
            <span className="flex-1 truncate">{p.nickname}</span>
            {p.id === setterId && <span title="Setter">✏️</span>}
            {solved.has(p.id) && <span title="Solved">✓</span>}
            <span className="tabular-nums text-slate-300">{p.score}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}