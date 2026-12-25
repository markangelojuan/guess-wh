import { motion } from 'motion/react'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  progress: number | null // null = idle, 0 to 1 = uploading
  disabled?: boolean
  onClick: () => void
}

/** A button that squeezes into a progress slider while work is running. */
export default function ProgressButton({ children, progress, disabled, onClick }: Props) {
  if (progress === null) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.96 }}
        className="h-14 w-full rounded-full bg-brand-500 font-display text-lg font-semibold text-white shadow-[0_5px_0_var(--color-brand-700)] disabled:opacity-50"
      >
        {children}
      </motion.button>
    )
  }

  const percent = Math.round(progress * 100)
  return (
    <div
      role="progressbar"
      aria-label="Uploading photo"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="flex h-14 flex-col justify-center gap-2"
    >
      <motion.div
        initial={{ height: 56 }}
        animate={{ height: 16 }}
        className="relative w-full rounded-full bg-slate-700"
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-brand-500"
          initial={{ width: '0%' }}
          animate={{ width: `${percent}%` }}
        />
        <motion.span
          aria-hidden
          className="absolute top-1/2 size-7 -translate-1/2 rounded-full border-4 border-brand-500 bg-slate-800"
          initial={{ left: '0%' }}
          animate={{ left: `${percent}%` }}
        />
      </motion.div>
      <p className="text-center text-sm font-bold text-slate-400">
        {percent === 0 ? 'Preparing photo…' : percent < 100 ? `Uploading ${percent}%` : 'Saving card…'}
      </p>
    </div>
  )
}