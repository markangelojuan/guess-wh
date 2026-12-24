import { useState } from "react";
import { LIMITS, TIMERS, type RoomSnapshot } from "@guess-wh/shared";
import { useGame } from "../store/game";
import { useNavigate } from "react-router-dom";
import HowToPlay from "./HowToPlay";

export default function Lobby({ snapshot }: { snapshot: RoomSnapshot }) {
  const navigate = useNavigate();
  const { session, updateSettings, kick, close, start, leave } = useGame();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const me = snapshot.players.find((p) => p.id === session?.playerId);
  const isHost = !!me?.isHost;
  const { rounds, setupSeconds, guessSeconds } = snapshot.settings;

  const turns = snapshot.players.length * rounds;
  const perTurn =
    setupSeconds + guessSeconds + (TIMERS.DEAL_MS + TIMERS.REVEAL_MS) / 1000;
  const estMinutes = Math.round((turns * perTurn) / 60);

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
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <header className="flex items-center justify-between rounded-xl bg-slate-800 p-4">
        <div>
          <p className="text-sm text-slate-400">Room code</p>
          <p className="text-3xl font-bold tracking-widest">{snapshot.code}</p>
        </div>
        <div className="flex gap-2">
          <HowToPlay />
          <button
            onClick={copy}
            className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600"
          >
            {copied ? "Copied!" : "Copy invite link"}
          </button>
        </div>
      </header>

      <section className="rounded-xl bg-slate-800 p-4">
        <h2 className="mb-3 font-semibold">
          Players ({snapshot.players.length}/{LIMITS.PLAYERS_MAX})
        </h2>
        <ul className="space-y-2">
          {snapshot.players.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-3 rounded-lg bg-slate-900 px-3 py-2"
            >
              <span className="text-2xl">{p.avatar}</span>
              <span className={p.connected ? "" : "text-slate-500"}>
                {p.nickname}
                {p.id === me?.id && " (you)"}
                {!p.connected && " · reconnecting…"}
              </span>
              {p.isHost && <span title="Host">👑</span>}
              {isHost && p.id !== me?.id && (
                <button
                  onClick={() => kick(p.id)}
                  className="ml-auto text-sm text-red-400 hover:text-red-300"
                >
                  Kick
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4 rounded-xl bg-slate-800 p-4">
        <h2 className="font-semibold">Settings</h2>

        <label className="flex items-center justify-between">
          <span>Rounds</span>
          <select
            disabled={!isHost}
            value={rounds}
            onChange={(e) => change({ rounds: Number(e.target.value) })}
            className="rounded bg-slate-900 px-3 py-1 disabled:opacity-60"
          >
            {Array.from(
              { length: LIMITS.ROUNDS_MAX - LIMITS.ROUNDS_MIN + 1 },
              (_, i) => LIMITS.ROUNDS_MIN + i,
            ).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <div className="flex justify-between">
            <span>Setup time</span>
            <span>{setupSeconds}s</span>
          </div>
          <input
            type="range"
            disabled={!isHost}
            min={TIMERS.TURN_SECONDS_MIN}
            max={TIMERS.TURN_SECONDS_MAX}
            step={5}
            value={setupSeconds}
            onChange={(e) => change({ setupSeconds: Number(e.target.value) })}
            className="w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between">
            <span>Guess time</span>
            <span>{guessSeconds}s</span>
          </div>
          <input
            type="range"
            disabled={!isHost}
            min={TIMERS.TURN_SECONDS_MIN}
            max={TIMERS.TURN_SECONDS_MAX}
            step={5}
            value={guessSeconds}
            onChange={(e) => change({ guessSeconds: Number(e.target.value) })}
            className="w-full"
          />
        </label>

        <p className="text-sm text-slate-400">
          {turns} turns, roughly {estMinutes} min with the current players.
        </p>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </section>

      <footer className="flex gap-3">
        {isHost ? (
          <>
            <button
              onClick={begin}
              disabled={snapshot.players.length < LIMITS.PLAYERS_MIN}
              title={`Need at least ${LIMITS.PLAYERS_MIN} players`}
              className="flex-1 rounded-lg bg-green-600 py-2 font-semibold hover:bg-green-500 disabled:opacity-50"
            >
              Start game
            </button>
            <button
              onClick={close}
              className="rounded-lg bg-red-700 px-4 py-2 hover:bg-red-600"
            >
              Close room
            </button>
          </>
        ) : (
          <p className="flex-1 py-2 text-slate-400">
            Waiting for the host to start…
          </p>
        )}
        <button
          onClick={() => {
            leave();
            navigate("/");
          }}
          className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600"
        >
          Leave
        </button>
      </footer>
    </div>
  );
}
