import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { LIMITS, TIMERS, type RoomSnapshot } from "@guess-wh/shared";
import { useGame } from "../../store/game";
import HowToPlay from "../shared/HowToPlay";
import HoldButton from "../ui/HoldButton";
import RoundPicker from "./RoundPicker";
import TiltSlider from "../ui/TiltSlider";

const card =
  "rounded-3xl border-2 border-slate-700 bg-slate-800 p-4 shadow-[0_6px_0_var(--color-slate-600)] sm:p-5";
const pill =
  "rounded-full border-2 border-b-4 border-slate-600 bg-slate-800 px-4 py-2 font-display font-semibold";

export default function Lobby({ snapshot }: { snapshot: RoomSnapshot }) {
  const navigate = useNavigate();
  const { session, updateSettings, kick, close, start, leave } = useGame();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kickId, setKickId] = useState<string | null>(null);

  const me = snapshot.players.find((p) => p.id === session?.playerId);
  const isHost = !!me?.isHost;
  const { rounds, setupSeconds, guessSeconds } = snapshot.settings;

  const turns = snapshot.players.length * rounds;
  const perTurn =
    setupSeconds + guessSeconds + (TIMERS.DEAL_MS + TIMERS.REVEAL_MS) / 1000;
  const estMinutes = Math.round((turns * perTurn) / 60);

  const missing = Math.max(0, LIMITS.PLAYERS_MIN - snapshot.players.length);
  const link = `${window.location.origin}/room/${snapshot.code}`;

  async function begin() {
    const res = await start();
    setError(res.ok ? null : res.error);
  }

  async function change(patch: Partial<typeof snapshot.settings>) {
    const res = await updateSettings({ ...snapshot.settings, ...patch });
    setError(res.ok ? null : res.error);
  }

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-md space-y-5 px-4 py-6 lg:max-w-4xl">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="font-bold text-slate-400">Room code</p>
          <p aria-label={snapshot.code} className="flex gap-2">
            {[...snapshot.code].map((char, i) => (
              <span
                key={i}
                aria-hidden
                className="flex h-14 w-12 items-center justify-center rounded-xl border-2 border-b-[5px] border-slate-600 bg-slate-800 font-display text-3xl font-bold"
              >
                {char}
              </span>
            ))}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={copy} className={pill}>
              {copied ? "✓ Copied!" : "🔗 Copy invite link"}
            </button>
            <HowToPlay className={pill} />
          </div>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-2">
          <section className={card}>
            <h2 className="mb-3 text-lg font-semibold">
              Players ({snapshot.players.length}/{LIMITS.PLAYERS_MAX})
            </h2>
            <motion.ul
              layoutScroll
              className="grid max-h-[22rem] grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] content-start gap-2 overflow-x-hidden overflow-y-auto overscroll-contain p-1"
            >
              <AnimatePresence initial={false}>
                {snapshot.players.map((p) => (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className={`flex h-14 min-w-0 items-center gap-2 rounded-2xl bg-slate-900 px-2 ${
                      p.id === me?.id ? "ring-2 ring-brand-500" : ""
                    }`}
                  >
                    <span
                      className={`text-2xl ${p.connected ? "" : "opacity-40"}`}
                    >
                      {p.avatar}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span
                        title={p.nickname}
                        className={`block truncate font-bold ${p.connected ? "" : "text-slate-500"}`}
                      >
                        {p.nickname}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {!p.connected
                          ? "reconnecting…"
                          : [p.isHost && "👑 host", p.id === me?.id && "you"]
                              .filter(Boolean)
                              .join(" · ")}
                      </span>
                    </span>
                    {isHost && p.id !== me?.id && (
                      <button
                        type="button"
                        aria-label={`Kick ${p.nickname}`}
                        onClick={() => {
                          if (kickId !== p.id) return setKickId(p.id);
                          setKickId(null);
                          kick(p.id);
                        }}
                        onBlur={() => setKickId(null)}
                        className={`h-8 min-w-8 shrink-0 rounded-full text-sm font-bold ${
                          kickId === p.id ? "bg-red-700 px-2" : "text-red-400"
                        }`}
                      >
                        {kickId === p.id ? "Kick?" : "✕"}
                      </button>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
              {Array.from({ length: missing }, (_, i) => (
                <li
                  key={`empty-${i}`}
                  className="flex h-14 items-center justify-center rounded-2xl border-2 border-dashed border-slate-600 text-sm text-slate-500"
                >
                  Waiting…
                </li>
              ))}
            </motion.ul>
          </section>

          <section className={`${card} space-y-5`}>
            <h2 className="text-lg font-semibold">
              Settings{" "}
              {!isHost && (
                <span className="text-sm text-slate-500">(host only)</span>
              )}
            </h2>
            <RoundPicker
              value={rounds}
              min={LIMITS.ROUNDS_MIN}
              max={LIMITS.ROUNDS_MAX}
              disabled={!isHost}
              onChange={(n) => change({ rounds: n })}
            />
            <TiltSlider
              label="Setup time"
              unit="s"
              value={setupSeconds}
              min={TIMERS.TURN_SECONDS_MIN}
              max={TIMERS.TURN_SECONDS_MAX}
              step={5}
              disabled={!isHost}
              onCommit={(n) => change({ setupSeconds: n })}
            />
            <TiltSlider
              label="Guess time"
              unit="s"
              value={guessSeconds}
              min={TIMERS.TURN_SECONDS_MIN}
              max={TIMERS.TURN_SECONDS_MAX}
              step={5}
              disabled={!isHost}
              onCommit={(n) => change({ guessSeconds: n })}
            />
            <p className="rounded-2xl bg-slate-900 px-3 py-2 text-center text-sm text-slate-400">
              ⏱️ {turns} turns, roughly {estMinutes} min with the current
              players.
            </p>
          </section>
        </div>

        {error && (
          <p role="alert" className="text-center font-bold text-red-400">
            {error}
          </p>
        )}

        <footer className="flex flex-col gap-3">
          {isHost ? (
            <HoldButton
              onConfirm={begin}
              disabled={missing > 0}
              className="bg-green-600 text-lg text-white shadow-[0_5px_0_#14532d]"
            >
              {missing > 0 ? `Need ${missing} more to start` : "Hold to start"}
            </HoldButton>
          ) : (
            <p className="py-2 text-center font-bold text-slate-400">
              Waiting for the host to start…
            </p>
          )}
          <div className="flex justify-center gap-3">
            <HoldButton
              onConfirm={() => {
                leave();
                navigate("/");
              }}
              className={`${pill} !px-4 !py-2`}
            >
              Hold to leave
            </HoldButton>
            {isHost && (
              <HoldButton
                onConfirm={close}
                className="border-2 border-b-4 border-red-900 bg-red-700 !px-4 !py-2 text-white"
              >
                Hold to close room
              </HoldButton>
            )}
          </div>
        </footer>
      </main>
    </MotionConfig>
  );
}
