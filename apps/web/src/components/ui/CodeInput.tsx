interface Props {
  length: number
  value: string
  onChange: (value: string) => void
}

/** One real input stretched invisibly over ticket-style boxes, so paste and mobile keyboards just work. */
export default function CodeInput({ length, value, onChange }: Props) {
  return (
    <label className="group block">
      <span className="mb-1.5 block text-center text-sm font-bold text-slate-400">Room code</span>
      <span className="relative flex justify-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\s/g, '').slice(0, length))}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="absolute inset-0 z-10 w-full cursor-text text-base opacity-0"
        />
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={`flex h-14 max-w-12 flex-1 items-center justify-center rounded-xl border-2 border-b-[5px] border-slate-700 bg-slate-800 font-display text-2xl font-bold uppercase ${
              i === Math.min(value.length, length - 1) ? 'group-focus-within:border-brand-500' : ''
            }`}
          >
            {value[i] ?? <span className="text-slate-600">•</span>}
          </span>
        ))}
      </span>
    </label>
  )
}