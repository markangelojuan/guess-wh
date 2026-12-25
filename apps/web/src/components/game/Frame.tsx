import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** Polaroid frame for anything visual: photo, flag. */
export default function Frame({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ rotate: -8, scale: 0.85, opacity: 0 }}
      animate={{ rotate: -2, scale: 1, opacity: 1 }}
      className="mx-auto w-fit max-w-full rounded-lg border-2 border-slate-700 bg-white p-3 pb-6 shadow-[0_6px_0_var(--color-slate-600)]"
    >
      {children}
    </motion.div>
  )
}