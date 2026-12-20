import { useCountdown } from '../hooks/useCountdown'

interface Props {
  endsAt?: number
  totalSeconds?: number // when given, a progress bar is shown
}

export default function Timer({ endsAt, totalSeconds }: Props) {
  const left = useCountdown(endsAt)
  const pct = totalSeconds ? Math.min(100, (left / totalSeconds) * 100) : 0

  return (
    <div className="flex items-center gap-3">
      <span className="w-10 text-right text-2xl font-bold tabular-nums">{left}</span>
      {totalSeconds && (
        <div className="h-2 flex-1 rounded bg-slate-700">
          <div
            className={`h-2 rounded transition-all ${pct < 25 ? 'bg-red-500' : 'bg-blue-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  )
}