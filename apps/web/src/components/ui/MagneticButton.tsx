import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'

interface Props {
  children: ReactNode
  disabled?: boolean
}

const spring = { stiffness: 200, damping: 15, mass: 0.4 }

/** Submit button that leans toward the mouse. The outer div is the "magnetic field". */
export default function MagneticButton({ children, disabled }: Props) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)

  function reset() {
    x.set(0)
    y.set(0)
  }

  function pull(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || disabled || reduced) return reset()
    const box = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - box.left - box.width / 2) * 0.12)
    y.set((e.clientY - box.top - box.height / 2) * 0.35)
  }

  return (
    <div className="-m-3 p-3" onPointerMove={pull} onPointerLeave={reset}>
      <motion.button
        type="submit"
        disabled={disabled}
        style={{ x: sx, y: sy }}
        whileTap={disabled ? undefined : { scale: 0.96 }}
        className="w-full rounded-full bg-brand-500 py-3.5 font-display text-lg font-semibold text-white shadow-[0_5px_0_var(--color-brand-700)] disabled:opacity-50"
      >
        {children}
      </motion.button>
    </div>
  )
}