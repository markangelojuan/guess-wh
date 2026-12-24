import { SCORING, type RoomSnapshot } from "@guess-wh/shared";
import { useGame } from "../store/game";
import GuessPanel from "./GuessPanel";
import Reveal from "./Reveal";
import Scoreboard from "./Scoreboard";
import SetupWhat from "./SetupWhat";
import Timer from "./Timer";
import GuessWhen from "./GuessWhen";
import SetupWhen from "./SetupWhen";
import SwapWho from "./SwapWho.tsx";
import SetupWhere from "./SetupWhere";
import HowToPlay from "./HowToPlay.tsx";

export default function Game({ snapshot }: { snapshot: RoomSnapshot }) {
  const session = useGame((s) => s.session);
  const turn = snapshot.turn;
  if (!turn) return <p className="p-6 text-center text-slate-400">Loading…</p>;

  const { phase, settings } = snapshot;
  const setter = snapshot.players.find((p) => p.id === turn.setterId);
  const isSetter = turn.setterId === session?.playerId;

  const totalSeconds =
    phase === "SETUP"
      ? settings.setupSeconds
      : phase === "GUESSING"
        ? settings.guessSeconds
        : undefined;

  return (
    <div className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-[1fr_16rem]">
      <div className="space-y-4">
        <header className="space-y-2 rounded-xl bg-slate-800 p-3">
          <div className="flex justify-between text-sm text-slate-400">
            <span>
              Round {turn.round}
              {turn.round === settings.rounds && (
                <span className="ml-2 rounded bg-amber-600 px-2 py-0.5 text-xs font-semibold text-white">
                  Final round ×{SCORING.FINAL_ROUND_MULTIPLIER}
                </span>
              )}
            </span>
            <HowToPlay className="text-blue-400 hover:underline" />
            <span>
              Turn {turn.index + 1} / {turn.totalTurns}
            </span>
          </div>
          <Timer endsAt={snapshot.endsAt} totalSeconds={totalSeconds} />
        </header>

        <main>
          {phase === "TURN_DEAL" && (
            <div className="space-y-2 rounded-xl bg-slate-800 p-8 text-center">
              <p className="text-3xl">{setter?.avatar}</p>
              <p className="text-xl font-semibold">
                {isSetter
                  ? "It's your turn!"
                  : `${setter?.nickname} is up next`}
              </p>
              <p className="text-slate-400">Type: {turn.mode}</p>
            </div>
          )}

          {phase === "SETUP" &&
            (isSetter ? (
              <>
                <SwapWho />
                {turn.mode === "WHEN" ? (
                  <SetupWhen />
                ) : turn.mode === "WHERE" ? (
                  <SetupWhere />
                ) : (
                  <SetupWhat />
                )}
              </>
            ) : (
              <div className="rounded-xl bg-slate-800 p-8 text-center text-slate-300">
                {setter?.nickname} is preparing a {turn.mode} puzzle…
              </div>
            ))}

          {phase === "GUESSING" &&
            (turn.mode === "WHEN" ? (
              <GuessWhen snapshot={snapshot} />
            ) : (
              <GuessPanel snapshot={snapshot} />
            ))}
          {phase === "REVEAL" && <Reveal snapshot={snapshot} />}
        </main>
      </div>

      <Scoreboard snapshot={snapshot} />
    </div>
  );
}
