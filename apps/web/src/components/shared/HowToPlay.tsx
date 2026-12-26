
import { useEffect, useState, type ReactNode } from "react";
import { HINTS, SCORING, TIMERS } from "@guess-wh/shared";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import SegmentedTabs from "../ui/SegmentedTabs";

const TABS = ["The Game", "Puzzle Types", "Points"] as const;
type Tab = (typeof TABS)[number];

const pct = (n: number) => `${Math.round(n * 100)}%`;
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

const MODE_INFO = [
  {
    icon: "💬",
    name: "WHAT",
    description: "Word puzzle",
    setter: "Choose a word (easy, medium or hard) and write a clue.",
    guesser:
      "Type the word. Blanks show its length, and letters are gradually revealed.",
  },
  {
    icon: "📅",
    name: "WHEN",
    description: "Date puzzle",
    setter: "Choose a year, month or exact date and write a clue.",
    guesser:
      "Pick a date. Guess as many times as you like, but only the exact answer earns points.",
  },
  {
    icon: "🧑",
    name: "WHO",
    description: "Photo puzzle",
    setter: "Use your prepared photo card. No extra setup needed!",
    guesser:
      "The photo gradually becomes clearer in 4 steps. Type who or what you think it is.",
  },
  {
    icon: "🚩",
    name: "WHERE",
    description: "Country puzzle",
    setter: "Choose a country from the list.",
    guesser:
      "Identify the country using its flag and the blanks.",
  },
];

function Block({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h3 className="font-semibold text-slate-400">{title}</h3>
      <div className="space-y-2 text-slate-300">{children}</div>
    </section>
  );
}

function Row({
  label,
  value,
  bad,
}: {
  label: string;
  value: string;
  bad?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4 rounded-lg bg-slate-900 px-3 py-2">
      <span className="text-slate-300">{label}</span>
      <span
        className={`shrink-0 font-semibold ${
          bad ? "text-red-400" : "text-green-400"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function TheGame() {
  const letters = HINTS.LETTER_REVEAL_AT.map(pct).join(" and ");

  return (
    <div className="space-y-5">
      <Block title="How a game works">
        <p>
          Everyone takes turns being the <b>Setter</b>. The Setter
          creates a puzzle while everyone else tries to guess the
          answer.
        </p>

      </Block>

      <Block title="Your turn">
        <p>
          As the Setter, you'll have time to prepare your puzzle.
          Once guessing starts, everyone races to solve it.
        </p>
        <p>
          The host chooses the setup and guessing time
          ({TIMERS.TURN_SECONDS_MIN}-{TIMERS.TURN_SECONDS_MAX} seconds each).
        </p>
      </Block>

      <Block title="Hints and guesses">
        <ul className="list-disc space-y-1 pl-5">
          <li>Wrong guesses are visible to everyone.</li>
          <li>
            Correct guesses only show who solved it, not the answer.
          </li>
          <li>
            Almost correct? You'll get a private "So close!" message.
          </li>
          <li>
            For WHAT, WHO and WHERE, letters are revealed at{" "}
            {letters} of the guessing time.
          </li>
        </ul>
      </Block>

      <Block title="Your WHO photo">
        <p>
          Upload a photo and give it a name before the game.
        </p>
        <p>
          During your first turn, you can choose to use your photo
          instead of your assigned puzzle. Otherwise, it automatically
          becomes your puzzle in the final round.
        </p>
      </Block>

      <Block title="Other things to know">
        <p>
          The final round gives guessers extra points
          (x{SCORING.FINAL_ROUND_MULTIPLIER}).
        </p>
        <p>
          Disconnect? You have {TIMERS.REJOIN_GRACE_MS / 1000} seconds
          to reconnect and keep your seat.
        </p>
      </Block>
    </div>
  );
}

function PuzzleTypes() {
  return (
    <div className="space-y-3">
      {MODE_INFO.map((m) => (
        <div
          key={m.name}
          className="space-y-3 rounded-xl border border-slate-600 p-3"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">{m.icon}</span>
            <div>
              <p className="font-bold text-slate-200">{m.name}</p>
              <p className="text-xs text-slate-500">{m.description}</p>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Create
            </p>
            <p className="text-slate-300">{m.setter}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Guess
            </p>
            <p className="text-slate-300">{m.guesser}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Points() {
  return (
    <div className="space-y-5">
      <Block title="Guessing points">
        <p>
          Solve the puzzle to earn{" "}
          <b>
            {SCORING.GUESSER_MIN}-{SCORING.GUESSER_MAX} points
          </b>
          .
        </p>
        <p>The faster you guess correctly, the more points you earn.</p>
      </Block>

      <Block title="Setting points">
        <p>
          Your score depends on how many players solve your puzzle.
          Aim for a puzzle that's challenging but not impossible!
        </p>

        <div className="space-y-2">
          <Row
            label={`${pct(SCORING.SETTER_IDEAL_MIN)}-${pct(SCORING.SETTER_IDEAL_MAX)} solve it`}
            value={signed(SCORING.SETTER_MAX)}
          />

          <Row
            label="Fewer players solve it"
            value="Less, down to 0"
          />

          <Row
            label="Nobody solves it"
            value={signed(SCORING.SETTER_PENALTY_NOBODY_SOLVED)}
            bad
          />

          <Row
            label={`More than ${pct(SCORING.SETTER_IDEAL_MAX)} solve it`}
            value={`Down to ${signed(SCORING.SETTER_PENALTY_TOO_EASY)}`}
            bad
          />

          <Row
            label="Run out of setup time"
            value={signed(SCORING.SETTER_PENALTY_TIMEOUT)}
            bad
          />
        </div>

        <p className="text-xs text-slate-500">
          The too-easy penalty is disabled when there are fewer than{" "}
          {SCORING.BANDS_MIN_GUESSERS} guessers.
        </p>
      </Block>

      <div className="rounded-xl bg-slate-900 p-3">
        <div className="mb-1 flex items-center gap-2 font-semibold text-slate-200">
          💡 The sweet spot
        </div>
        <p className="text-slate-300">
          Aim for a puzzle that some players solve and some don't!
        </p>
      </div>
    </div>
  );
}

export default function HowToPlay({
  className = "rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600",
}: {
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("The Game");

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
      >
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
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 32,
                }}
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
                    options={TABS.map((t) => ({
                      value: t,
                      label: t,
                    }))}
                    value={tab}
                    onChange={setTab}
                  />
                </div>

                <div className="overflow-y-auto px-4 pb-4">
                  {tab === "The Game" && <TheGame />}
                  {tab === "Puzzle Types" && <PuzzleTypes />}
                  {tab === "Points" && <Points />}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
