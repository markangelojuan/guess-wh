import type { RoomSnapshot } from "@guess-wh/shared";
import { formatWhen } from "../dates";
import { photoSrc } from "../socket";
import Flag from "./Flag";

export default function Reveal({ snapshot }: { snapshot: RoomSnapshot }) {
  const result = snapshot.result;
  if (!result) return null;

  const nameOf = (id: string) =>
    snapshot.players.find((p) => p.id === id)?.nickname ?? "???";
  const setterName = nameOf(snapshot.turn?.setterId ?? "");
  const deltas = Object.entries(result.deltas).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4 rounded-xl bg-slate-800 p-4 text-center">
      {result.setterTimedOut ? (
        <>
          <p className="text-3xl">⏰</p>
          <p className="text-xl font-semibold">{setterName} ran out of time</p>
        </>
      ) : (
        <>
          <p className="text-sm uppercase tracking-wide text-slate-400">
            The answer was
          </p>
          <p className="text-4xl font-bold uppercase tracking-wider">
            {snapshot.turn?.whenPrecision
              ? formatWhen(result.answer, snapshot.turn.whenPrecision)
              : result.answer}
          </p>
          {result.fullPhotoUrl && (
            <img
              src={photoSrc(result.fullPhotoUrl)}
              alt={result.answer}
              className="mx-auto max-h-80 rounded-lg"
            />
          )}
          {snapshot.turn?.flagCode && (
            <Flag code={snapshot.turn.flagCode} size="6rem" />
          )}
          {result.solvedBy.length === 0 && (
            <p className="text-slate-400">Nobody got it!</p>
          )}
        </>
      )}

      {snapshot.turn?.whenPrecision && result.whenGuesses && (
        <ul className="mx-auto max-w-sm space-y-1 text-left text-sm">
          {[...result.whenGuesses]
            .sort((a, b) => b.closeness - a.closeness)
            .map((g) => (
              <li key={g.playerId} className="flex justify-between px-3">
                <span>
                  {nameOf(g.playerId)}:{" "}
                  {formatWhen(g.date, snapshot.turn!.whenPrecision!)}
                </span>
                <span className="text-slate-400">
                  {Math.round(g.closeness * 100)}% close
                </span>
              </li>
            ))}
        </ul>
      )}

      <ul className="mx-auto max-w-sm space-y-1 text-left">
        {deltas.map(([id, pts]) => (
          <li
            key={id}
            className="flex justify-between rounded bg-slate-900 px-3 py-1"
          >
            <span>
              {nameOf(id)}
              {id === snapshot.turn?.setterId && " ✏️"}
            </span>
            <span className={pts >= 0 ? "text-green-400" : "text-red-400"}>
              {pts >= 0 ? "+" : ""}
              {pts}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
