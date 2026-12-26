import { motion } from 'motion/react'
import { useId } from 'react'

interface Props {
  value: number
  min: number
  max: number
  disabled?: boolean
  onChange: (value: number) => void
}

export default function RoundPicker({ value, min, max, disabled, onChange }: Props) {
  const ringId = useId()
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 font-bold">Rounds</legend>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
          <motion.button
            key={n}
            type="button"
            aria-pressed={n === value}
            disabled={disabled}
            whileTap={disabled ? undefined : { scale: 0.85 }}
            onClick={() => n !== value && onChange(n)}
            className={`relative size-12 rounded-full border-2 border-b-[5px] border-slate-600 bg-slate-900 font-display text-lg font-bold ${
              n === value ? '' : 'disabled:opacity-50'
            }`}
          >
            {n === value && (
              <motion.span layoutId={ringId} className="absolute -inset-0.5 rounded-full bg-brand-500" />
            )}
            <span className={`relative ${n === value ? 'text-white' : ''}`}>{n}</span>
          </motion.button>
        ))}
      </div>
    </fieldset>
  )
}