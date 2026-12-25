import { motion } from 'motion/react'
import { useId } from 'react' 

interface Props<T extends string> {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export default function SegmentedTabs<T extends string>({ options, value, onChange }: Props<T>) {
  const pillId = useId();

  return (
    <div className="grid auto-cols-fr grid-flow-col rounded-full bg-slate-900 p-1 ring-2 ring-slate-700">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className="relative rounded-full py-2.5 font-display font-semibold"
          >
            {active && (
              <motion.span
                layoutId={pillId} 
                className="absolute inset-0 rounded-full bg-brand-500 shadow-md"
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
              />
            )}
            <span className={`relative transition-colors ${active ? 'text-white' : 'text-slate-400'}`}>
              {o.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}