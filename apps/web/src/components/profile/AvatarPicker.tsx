import { motion } from 'motion/react'
import { AVATARS } from '../../avatars'

interface Props {
  value: string
  onChange: (avatar: string) => void
}

export default function AvatarPicker({ value, onChange }: Props) {
  function shuffle() {
    const others = AVATARS.filter((a) => a !== value)
    onChange(others[Math.floor(Math.random() * others.length)])
  }

  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Choose your avatar</legend>

      <div className="flex flex-col items-center gap-2">
        <div className="flex size-24 items-center justify-center rounded-full border-4 border-brand-500 bg-slate-900 shadow-[0_5px_0_var(--color-slate-600)]">
          <motion.span
            key={value}
            initial={{ scale: 0.3, rotate: -25 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 14 }}
            className="text-5xl"
          >
            {value}
          </motion.span>
        </div>
        <button type="button" onClick={shuffle} className="px-3 py-1 text-sm font-bold text-slate-400 underline underline-offset-4">
          🎲 Surprise me
        </button>
      </div>

      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {AVATARS.map((a) => (
          <motion.button
            key={a}
            type="button"
            aria-pressed={a === value}
            onClick={() => onChange(a)}
            whileHover={{ y: -4, rotate: -6 }}
            whileTap={{ scale: 0.85 }}
            className="relative aspect-square rounded-full bg-slate-900 text-2xl"
          >
            {a === value && (
              <motion.span
                layoutId="avatar-ring"
                className="absolute inset-0 rounded-full bg-brand-400/25 ring-[3px] ring-brand-500"
              />
            )}
            <span className="relative">{a}</span>
          </motion.button>
        ))}
      </div>
    </fieldset>
  )
}