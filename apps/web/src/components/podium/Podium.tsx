import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import type { RoomSnapshot } from "@guess-wh/shared";
import { useGame } from "../../store/game";
import Confetti from "../ui/Confetti";
import MagneticButton from "../ui/MagneticButton";

// indexed by rank: 1st, 2nd, 3rd
const PLACES = [
  {
    medal: "🥇",
    height: 144,
    delay: 1.4,
    block: "border-brand-700 bg-brand-500",
  },
  {
    medal: "🥈",
    height: 104,
    delay: 0.8,
    block: "border-slate-600 bg-slate-700",
  },
  {
    medal: "🥉",
    height: 76,
    delay: 0.2,
    block: "border-slate-600 bg-slate-700",
  },
];

export default function Podium({ snapshot }: { snapshot: RoomSnapshot }) {
  const navigate = useNavigate();
  const leave = useGame((s) => s.leave);
  const myId = useGame((s) => s.session?.playerId);
  const [celebrate, setCelebrate] = useState(false);

  const playAgain = useGame((s) => s.playAgain);
  const [error, setError] = useState<string | null>(null);
  const isHost = !!snapshot.players.find((p) => p.id === myId)?.isHost;

  // confetti once the winner is up
  useEffect(() => {
    const timer = setTimeout(() => setCelebrate(true), 1600);
    return () => clearTimeout(timer);
  }, []);

  const ranked = [...snapshot.players].sort((a, b) => b.score - a.score);
  const rest = ranked.slice(3);
  // visual order: 2nd, 1st, 3rd
  const order = [1, 0, 2].filter((rank) => ranked[rank]);

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-md space-y-6 px-4 py-6 lg:max-w-xl">
        {celebrate && <Confetti />}
        <h1 className="text-center text-4xl font-bold">🏆 Final results</h1>

        <div className="flex items-end justify-center gap-2 sm:gap-3">
          {order.map((rank) => {
            const p = ranked[rank];
            const place = PLACES[rank];
            return (
              <div
                key={p.id}
                className="flex min-w-0 flex-1 basis-0 flex-col items-center gap-1 sm:max-w-36"
              >
                <motion.div
                  initial={{ opacity: 0, y: -30, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", delay: place.delay + 0.3 }}
                  className="flex w-full flex-col items-center"
                >
                  {rank === 0 && (
                    <span aria-hidden className="text-3xl">
                      👑
                    </span>
                  )}
                  <span
                    className={`flex size-16 items-center justify-center rounded-full border-4 bg-slate-800 text-3xl ${
                      p.id === myId ? "border-brand-500" : "border-slate-600"
                    }`}
                  >
                    {p.avatar}
                  </span>
                  <span className="max-w-full truncate font-bold">
                    {p.nickname}
                  </span>
                </motion.div>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: place.height }}
                  transition={{
                    delay: place.delay,
                    type: "spring",
                    stiffness: 120,
                    damping: 14,
                  }}
                  className={`flex w-full flex-col items-center gap-1 overflow-hidden rounded-t-2xl border-2 border-b-0 pt-2 ${place.block}`}
                >
                  <span aria-label={`Place ${rank + 1}`} className="text-3xl">
                    {place.medal}
                  </span>
                  <span
                    className={`font-display font-semibold tabular-nums ${rank === 0 ? "text-white" : ""}`}
                  >
                    {p.score}
                  </span>
                </motion.div>
              </div>
            );
          })}
        </div>

        {rest.length > 0 && (
          <section className="rounded-3xl border-2 border-slate-700 bg-slate-800 p-3 shadow-[0_6px_0_var(--color-slate-600)]">
            <ul className="max-h-80 space-y-1.5 overflow-y-auto overscroll-contain p-1">
              {rest.map((p, i) => (
                <li
                  key={p.id}
                  className={`flex items-center gap-2 rounded-2xl bg-slate-900 px-3 py-1.5 ${
                    p.id === myId ? "ring-2 ring-brand-500" : ""
                  }`}
                >
                  <span className="w-6 text-center text-xs font-bold text-slate-500">
                    {i + 4}
                  </span>
                  <span className="text-xl">{p.avatar}</span>
                  <span className="min-w-0 flex-1 truncate font-bold">
                    {p.nickname}
                  </span>
                  <span className="font-display font-semibold tabular-nums">
                    {p.score}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {isHost ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await playAgain();
              setError(res.ok ? null : res.error);
            }}
          >
            <MagneticButton>Play again</MagneticButton>
          </form>
        ) : (
          <p className="text-center font-bold text-slate-400">
            Waiting for the host to play again…
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="text-center text-sm font-bold text-red-400"
          >
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            leave();
            navigate("/");
          }}
          className="mx-auto block rounded-full border-2 border-b-4 border-slate-600 bg-slate-800 px-5 py-2 font-display font-semibold"
        >
          Leave room
        </button>
      </main>
    </MotionConfig>
  );
}
