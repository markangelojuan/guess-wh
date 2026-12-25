import { useEffect, useState, type ReactNode } from 'react'
import { HINTS, LIMITS, SCORING, TIMERS, WHEN } from '@guess-wh/shared'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import SegmentedTabs from './ui/SegmentedTabs'

const TABS = ['Basics', 'Modes', 'Scoring'] as const
type Tab = (typeof TABS)[number]

const pct = (n: number) => `${Math.round(n * 100)}%`
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

const MODE_INFO = [
  {
    icon: '💬',
    name: 'WHAT',
    setter: 'Pick one of three words (easy, medium, hard) and write a clue.',
    guesser: 'Type the word. Blanks show its length and letters appear over time.',
  },
  {
    icon: '📅',
    name: 'WHEN',
    setter: 'Pick a year, a month or an exact day, and write a clue.',
    guesser: 'Pick a date. You can try as often as you like, and closer dates score more.',
  },
  {
    icon: '🧑',
    name: 'WHO',
    setter: 'Uses your prepared photo card. There is no setup, the photo is the puzzle.',
    guesser: 'The photo starts blurred and sharpens in 4 steps. Type who or what it is.',
  },
  {
    icon: '🚩',
    name: 'WHERE',
    setter: 'Pick any country from the list.',
    guesser: 'You see only its flag and blanks. Type the country.',
  },
]

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="font-semibold text-slate-500">{title}</h3>
      <div className="space-y-2 text-slate-300">{children}</div>
    </section>
  )
}

function Row({ label, value, bad }: { label: string; value: string; bad?: boolean }) {
  return (
    <div className="flex justify-between gap-4 rounded bg-slate-900 px-3 py-1.5">
      <span>{label}</span>
      <span className={`shrink-0 font-semibold ${bad ? 'text-red-400' : 'text-green-400'}`}>
        {value}
      </span>
    </div>
  )
}

function Basics() {
  const letters = HINTS.LETTER_REVEAL_AT.map(pct).join(' and ')
  return (
    <div className="space-y-4">
      <Block title="The game">
        <p>
          Everyone takes a turn as the <b>Setter</b> in every round ({LIMITS.ROUNDS_MIN}-
          {LIMITS.ROUNDS_MAX} rounds, the host chooses). The Setter prepares a puzzle and
          everyone else races to solve it.
        </p>
        <p>
          The host sets the setup and guess times ({TIMERS.TURN_SECONDS_MIN}-
          {TIMERS.TURN_SECONDS_MAX}s each).
        </p>
      </Block>
      <Block title="Guessing">
        <p>
          Wrong guesses show to everybody. A correct guess only shows "✓ name guessed it", so
          nobody can copy it. A near miss gets a private "So close!".
        </p>
        <p>
          Hints: letters are revealed at {letters} of the time (WHAT, WHO and WHERE).
        </p>
      </Block>
      <Block title="WHO cards">
        <p>
          Before the game you can upload a photo and name it. In your first turn you may swap
          it in for the puzzle you were dealt. If you don't, it is played automatically in the
          last round.
        </p>
      </Block>
      <Block title="Good to know">
        <p>
          The final round counts ×{SCORING.FINAL_ROUND_MULTIPLIER} for guessers. If you
          disconnect, you have {TIMERS.REJOIN_GRACE_MS / 1000} seconds to come back and keep
          your seat.
        </p>
      </Block>
    </div>
  )
}

function Modes() {
  return (
    <div className="space-y-3">
      {MODE_INFO.map((m) => (
        <div key={m.name} className="space-y-1 rounded-lg bg-slate-900 p-3">
          <p className="font-semibold text-slate-500">
            {m.icon} {m.name}
          </p>
          <p className="text-slate-300">
            <span className="text-slate-500">Setter: </span>
            {m.setter}
          </p>
          <p className="text-slate-300">
            <span className="text-slate-500">Guessers: </span>
            {m.guesser}
          </p>
        </div>
      ))}
    </div>
  )
}

function Scoring() {
  return (
    <div className="space-y-4">
      <Block title="Guessing">
        <p>
          A correct answer earns {SCORING.GUESSER_MIN}-{SCORING.GUESSER_MAX} points: the
          faster, the more.
        </p>
      </Block>
      <Block title="WHEN: partial credit">
        <p>
          A wrong date still scores: points × closeness. An exact date is 100%, and closeness
          falls to 0% at {WHEN.ZERO_AT.year} years (year), {WHEN.ZERO_AT.month} months
          (month) or {WHEN.ZERO_AT.day} days (day) away. Your best try counts, and
          from {pct(WHEN.SOLVED_MIN_CLOSENESS)} closeness a guess counts as solved for the
          Setter.
        </p>
      </Block>
      <Block title="Setting a puzzle">
        <Row
          label={`${pct(SCORING.SETTER_IDEAL_MIN)}-${pct(SCORING.SETTER_IDEAL_MAX)} of guessers solve it`}
          value={signed(SCORING.SETTER_MAX)}
        />
        <Row label="Fewer solve it" value="less, down to 0" />
        <Row
          label="Nobody solves it"
          value={signed(SCORING.SETTER_PENALTY_NOBODY_SOLVED)}
          bad
        />
        <Row
          label={`More than ${pct(SCORING.SETTER_IDEAL_MAX)} solve it`}
          value={`down to ${signed(SCORING.SETTER_PENALTY_TOO_EASY)}`}
          bad
        />
        <Row
          label="You run out of setup time"
          value={signed(SCORING.SETTER_PENALTY_TIMEOUT)}
          bad
        />
        <p className="text-xs text-slate-500">
          With fewer than {SCORING.BANDS_MIN_GUESSERS} guessers, the "too easy" penalty is
          switched off.
        </p>
      </Block>
      <p className="rounded-lg bg-slate-900 p-3 text-slate-300">
        Tip: aim for a puzzle that some players solve and some don't.
      </p>
    </div>
  )
}

export default function HowToPlay({
  className = 'rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600',
}: {
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('Basics')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        How to play
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="How to play"
                onClick={(e) => e.stopPropagation()}
                initial={{ y: 60 }}
                animate={{ y: 0 }}
                exit={{ y: 60 }}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="flex h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl bg-slate-800 text-sm sm:h-[36rem] sm:max-h-[85dvh] sm:rounded-3xl"
              >
                <div className="flex items-center justify-between px-4 pt-4">
                  <h2 className="text-lg font-bold">How to play</h2>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                    className="rounded px-2 text-2xl leading-none text-slate-400 hover:text-slate-100"
                  >
                    ×
                  </button>
                </div>

                <div className="p-4">
                  <SegmentedTabs
                    options={TABS.map((t) => ({ value: t, label: t }))}
                    value={tab}
                    onChange={setTab}
                  />
                </div>

                <div className="overflow-y-auto px-4 pb-4">
                  {tab === 'Basics' && <Basics />}
                  {tab === 'Modes' && <Modes />}
                  {tab === 'Scoring' && <Scoring />}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}