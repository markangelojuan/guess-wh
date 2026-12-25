import { animate, motion, useMotionValue, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  onConfirm: () => void
  disabled?: boolean
  seconds?: number
  className?: string
}

/** Fires only after being held down. Works with mouse, touch and Space/Enter. */
export default function HoldButton({ children, onConfirm, disabled, seconds = 1, className = '' }: Props) {
  const progress = useMotionValue(0)
  const run = useRef<AnimationPlaybackControls | null>(null)

  useEffect(() => () => run.current?.stop(), [])

  function start() {
    if (disabled) return
    run.current?.stop()
    run.current = animate(progress, 1, {
      duration: seconds * (1 - progress.get()),
      ease: 'linear',
      onComplete: () => {
        progress.set(0)
        onConfirm()
      },
    })
  }

  function cancel() {
    run.current?.stop()
    run.current = animate(progress, 0, { duration: 0.2 })
  }

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        e.preventDefault()
        if (!e.repeat) start()
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') cancel()
      }}
      onBlur={cancel}
      // screen readers send a click with no pointer: confirm straight away
      onClick={(e) => e.detail === 0 && onConfirm()}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative touch-none overflow-hidden rounded-full px-5 py-3.5 font-display font-semibold select-none disabled:opacity-50 ${className}`}
    >
      <motion.span aria-hidden className="absolute inset-0 origin-left bg-black/25" style={{ scaleX: progress }} />
      <span className="relative">{children}</span>
    </motion.button>
  )
}