import { motion, useReducedMotion } from 'motion/react'

const COLORS = ['#c2491d', '#e0662f', '#15803d', '#b45309', '#2563eb']

// fixed spread worked out from the index, so renders stay pure
const PIECES = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 10) * 0.08,
  duration: 1.8 + (i % 5) * 0.25,
  color: COLORS[i % COLORS.length],
  spin: i % 2 ? 540 : -540,
}))

export default function Confetti() {
  if (useReducedMotion()) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {PIECES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute -top-4 h-3 w-2 rounded-sm"
          style={{ left: `${p.left}%`, backgroundColor: p.color }}
          initial={{ y: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '105dvh', rotate: p.spin, opacity: [1, 1, 0] }}
          transition={{ delay: p.delay, duration: p.duration, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}