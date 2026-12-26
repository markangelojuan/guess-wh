import type { ReactNode } from 'react'
import MagneticButton from '../../ui/MagneticButton'
import StageCard from '../StageCard'

interface Props {
  title: string
  subtitle?: string
  ready: boolean
  busy: boolean
  error: string | null
  onSubmit: () => void
  children: ReactNode // the only part that differs between modes
}

export default function SetupLayout({ title, subtitle, ready, busy, error, onSubmit, children }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (ready && !busy) onSubmit()
      }}
    >
      <StageCard title={title} subtitle={subtitle}>
        {children}
        <p className="rounded-2xl bg-slate-900 px-3 py-2 text-sm text-slate-400">
          ⚖️ Not too hard and not too easy: if nobody solves it, or everybody does, you lose points.
        </p>
        {error && <p role="alert" className="text-sm font-bold text-red-400">{error}</p>}
        <MagneticButton disabled={busy || !ready}>{busy ? 'Sending…' : 'Start guessing'}</MagneticButton>
      </StageCard>
    </form>
  )
}