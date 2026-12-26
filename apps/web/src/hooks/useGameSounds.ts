import { useEffect } from "react";
import { play } from "../sound";
import { useGame } from "../store/game";

export function useGameSounds() {
  useEffect(
    () =>
      useGame.subscribe((s, prev) => {
        const phase = s.snapshot?.phase;
        if (phase !== prev.snapshot?.phase) {
          if (
            phase === "TURN_DEAL" &&
            s.snapshot?.turn?.setterId === s.session?.playerId
          )
            play("turn");
          if (phase === "REVEAL") play("reveal");
          if (phase === "PODIUM") play("win");
        }
        const last = s.feed.at(-1);
        if (
          last?.kind === "correct" &&
          last.playerId === s.session?.playerId &&
          last.id !== prev.feed.at(-1)?.id
        )
          play("correct");
        if (s.closeHint && !prev.closeHint) play("close");
      }),
    [],
  );
}
