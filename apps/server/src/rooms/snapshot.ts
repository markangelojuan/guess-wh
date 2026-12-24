import type { PublicTurn, RoomSnapshot } from "@guess-wh/shared";
import { getCard, photoPath } from "../photos/store";
import type { Room } from "./types";

function toPublicTurn(room: Room): PublicTurn | undefined {
  const t = room.turn;
  if (!t) return undefined;

  const pub: PublicTurn = {
    index: t.index,
    round: t.round,
    totalTurns: room.schedule.length,
    setterId: t.setterId,
    mode: t.mode,
    solvedIds: [...t.solved.keys()],
  };

  const visible = room.phase === "GUESSING" || room.phase === "REVEAL";
  if (visible && t.answer) {
    pub.clue = t.clue;
    pub.wordLengths = t.wordLengths;
  }
  if (room.phase === "GUESSING" && t.answer) {
    const letters = Array.from(t.answer.replace(/\s+/g, ""));
    pub.revealedLetters = Object.fromEntries(
      [...t.revealed].map((i) => [i, letters[i].toUpperCase()]),
    );
  }
  if (visible && t.answer && t.mode === "WHEN") {
    pub.whenPrecision = t.precision;
  }

  if (
    room.phase === "GUESSING" &&
    t.mode === "WHO" &&
    t.photoStage !== undefined
  ) {
    const id = getCard(room.code, t.setterId)?.stageIds[t.photoStage];
    if (id) {
      pub.photoUrl = photoPath(id);
      pub.photoStage = t.photoStage;
    }
  }

  if (visible && t.answer && t.mode === "WHERE") {
    pub.flagCode = t.flagCode;
  }

  return pub;
}

// Strips secrets (tokens, socket ids, timers, the answer) before anything goes to clients
export function toSnapshot(room: Room): RoomSnapshot {
  return {
    code: room.code,
    phase: room.phase,
    settings: room.settings,
    turnOrder: room.turnOrder,
    players: [...room.players.values()].map(
      ({ token, socketId, graceTimer, ...p }) => ({
        ...p,
        isHost: p.id === room.hostId,
      }),
    ),
    turn: toPublicTurn(room),
    result: room.result ?? undefined, // only set during REVEAL
    endsAt: room.endsAt ?? undefined,
    serverNow: Date.now(),
  };
}
