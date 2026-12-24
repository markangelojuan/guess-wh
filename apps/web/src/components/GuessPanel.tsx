import { useEffect, useRef, useState } from "react";
import { LIMITS, type RoomSnapshot } from "@guess-wh/shared";
import { useGame } from "../store/game";
import Blanks from "./Blanks";
import { photoSrc } from "../socket";
import Flag from "./Flag";

export default function GuessPanel({ snapshot }: { snapshot: RoomSnapshot }) {
  const { session, feed, closeHint, submitGuess } = useGame();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const turn = snapshot.turn!;
  const me = session?.playerId ?? "";
  const isSetter = turn.setterId === me;
  const solved = turn.solvedIds.includes(me);
  const nameOf = (id: string) =>
    snapshot.players.find((p) => p.id === id)?.nickname ?? "???";

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [feed.length]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const guess = text.trim();
    if (!guess) return;
    const res = await submitGuess(guess);
    if (res.ok) {
      setText("");
      setError(null);
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl bg-slate-800 p-4 text-center">
        <p className="text-sm uppercase tracking-wide text-slate-400">
          {turn.mode === "WHO"
            ? "WHO is it?"
            : turn.mode === "WHERE"
              ? "WHERE is this flag from?"
              : "WHAT is it?"}
        </p>
        {turn.photoUrl && (
          <img
            src={photoSrc(turn.photoUrl)}
            alt="Mystery"
            className="mx-auto max-h-80 rounded-lg"
          />
        )}
        {turn.flagCode && <Flag code={turn.flagCode} size="8rem" />}
        {turn.clue && <p className="text-xl">{turn.clue}</p>}
        {turn.wordLengths && (
          <Blanks
            lengths={turn.wordLengths}
            revealed={turn.revealedLetters ?? {}}
          />
        )}
      </div>

      <div className="rounded-xl bg-slate-800 p-3">
        <ul ref={listRef} className="h-48 space-y-1 overflow-y-auto text-sm">
          {feed.length === 0 && (
            <li className="text-slate-500">Guesses will show up here…</li>
          )}
          {feed.map((e) =>
            e.kind === "correct" ? (
              <li key={e.id} className="font-semibold text-green-400">
                ✓ {nameOf(e.playerId)} guessed it!
              </li>
            ) : (
              <li key={e.id}>
                <span className="font-semibold">{nameOf(e.playerId)}:</span>{" "}
                {e.text}
              </li>
            ),
          )}
        </ul>

        {closeHint && (
          <p className="mt-2 text-center font-semibold text-amber-300">
            So close!
          </p>
        )}

        {isSetter ? (
          <p className="mt-3 text-center text-slate-400">
            You're the setter. Watch them squirm 😏
          </p>
        ) : solved ? (
          <p className="mt-3 text-center font-semibold text-green-400">
            You got it! Wait for the others…
          </p>
        ) : (
          <form onSubmit={submit} className="mt-3 flex gap-2">
            <input
              autoFocus
              value={text}
              maxLength={LIMITS.ANSWER_MAX}
              onChange={(e) =>
                setText(e.target.value.replace(/[^\p{L} ]/gu, ""))
              }
              placeholder="Type your guess…"
              className="flex-1 rounded-lg bg-slate-900 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
            />
            <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500">
              Guess
            </button>
          </form>
        )}
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </div>
    </div>
  );
}
