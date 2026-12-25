import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'motion/react'
import { useEffect, useId, useState } from 'react'

interface Props {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  disabled?: boolean
  onCommit: (value: number) => Promise<void> | void
}

export default function TiltSlider({ label, value, min, max, step, unit = '', disabled, onCommit }: Props) {
  const id = useId()
  const reduced = useReducedMotion()
  // local value while dragging, so the server is only called on release
  const [draft, setDraft] = useState<number | null>(null)
  const shown = draft ?? value
  const percent = ((shown - min) / (max - min)) * 100

  const position = useMotionValue(percent)
  useEffect(() => position.set(percent), [percent, position])
  const velocity = useVelocity(position)
  const tilt = useSpring(useTransform(velocity, [-200, 200], [30, -30]), { stiffness: 300, damping: 14 })

  async function commit() {
    if (draft === null) return
    if (draft !== value) await onCommit(draft)
    setDraft((d) => (d === draft ? null : d))
  }

  // lines the tooltip up with the centre of the 28px thumb
  const left = `calc(${percent}% + ${14 - percent * 0.28}px)`

  return (
    <div>
      <label htmlFor={id} className="font-bold">{label}</label>
      <div className="relative mt-1 pt-9">
        <div className="pointer-events-none absolute top-0 -translate-x-1/2" style={{ left }}>
          <motion.output
            htmlFor={id}
            style={{ rotate: reduced ? 0 : tilt, originY: 1 }}
            className="block rounded-lg bg-slate-100 px-2.5 py-1 font-display text-sm font-semibold whitespace-nowrap text-slate-800 tabular-nums"
          >
            {shown}{unit}
          </motion.output>
          <span className="mx-auto -mt-1 block size-2 rotate-45 bg-slate-100" />
        </div>
        <div className="relative h-7">
          <div className="absolute inset-x-0 top-2 h-3 overflow-hidden rounded-full bg-slate-700">
            <div className="h-full bg-brand-500" style={{ width: left }} />
          </div>
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={shown}
            disabled={disabled}
            onChange={(e) => setDraft(Number(e.target.value))}
            onPointerUp={commit}
            onPointerCancel={commit}
            onKeyUp={commit}
            onBlur={commit}
            className="absolute inset-0 w-full cursor-grab appearance-none bg-transparent disabled:cursor-default disabled:opacity-60 [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-brand-500 [&::-moz-range-thumb]:bg-slate-800 [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-brand-500 [&::-webkit-slider-thumb]:bg-slate-800"
          />
        </div>
      </div>
    </div>
  )
}