import { randomInt } from "node:crypto";
import {
  COUNTRY_BY_CODE,
  HINTS,
  LIMITS,
  S2C,
  SCORING,
  TIMERS,
  WHEN,
  guessSchema,
  setupSchema,
  type FeedEntry,
  type Mode,
  type TurnPrivate,
  type TurnResult,
} from "@guess-wh/shared";
import { pickWords } from "../content/words";
import type { Result, Room, ServerTurn } from "../rooms/types";
import { closeness, toUnits } from "./dates";
import { isClean } from "../utils/filter";
import { newId } from "../utils/ids";
import { shuffle } from "../utils/random";
import { clueLeaksAnswer, isCloseAny, isCorrectAny } from "./matching";
import { guesserPoints, setterPoints } from "./scoring";
import { addTimer, clearTimers } from "./timers";
import {
  deleteCard,
  deleteRoomCards,
  getCard,
  photoPath,
} from "../photos/store";
import { recentWords, rememberWords } from "../content/recent";

export interface EngineIO {
  broadcast(room: Room): void;
  toPlayer(room: Room, playerId: string, event: string, data?: unknown): void;
  toRoom(room: Room, event: string, data?: unknown): void;
}

// WHO is never dealt randomly: it comes from a prepared card (swap or last-round auto-deal)
const DEALABLE: Mode[] = ["WHERE", "WHAT", "WHEN"];

const OK = { ok: true as const };
const fail = (error: string) => ({ ok: false as const, error });

export class GameEngine {
  constructor(private io: EngineIO) {}

  // ---------- public API (called by socket handlers) ----------

  start(room: Room, playerId: string): Result<object> {
    if (room.hostId !== playerId) return fail("Only the host can start");
    if (room.phase !== "LOBBY") return fail("Game already started");
    if (room.players.size < LIMITS.PLAYERS_MIN) {
      return fail(`Need at least ${LIMITS.PLAYERS_MIN} players`);
    }

    // Fixed turn order for the whole game
    room.turnOrder = shuffle([...room.players.keys()]);
    room.roundSize = room.turnOrder.length;
    room.schedule = Array.from(
      { length: room.settings.rounds },
      () => room.turnOrder,
    ).flat();
    room.turnIndex = -1;
    room.usedWords.clear();
    for (const p of room.players.values()) p.cardDone = false;

    this.setPhase(room, "CARD_PREP", TIMERS.CARD_PREP_MS, () =>
      this.nextTurn(room),
    );
    this.io.broadcast(room);
    return OK;
  }

  // ready = true needs an uploaded card (upload route comes later), false = skip
  finishCard(room: Room, playerId: string, ready: boolean): Result<object> {
    const player = room.players.get(playerId);
    if (!player || room.phase !== "CARD_PREP")
      return fail("Not in card preparation");
    if (ready && !player.hasCard) return fail("Upload a photo first");
    player.cardDone = true;
    if (!this.checkProgress(room)) this.io.broadcast(room);
    return OK;
  }

  submitSetup(room: Room, playerId: string, payload: unknown): Result<object> {
    const turn = room.turn;
    if (room.phase !== "SETUP" || !turn || turn.setterId !== playerId) {
      return fail("Not your setup");
    }
    const parsed = setupSchema.safeParse(payload);
    if (!parsed.success) return fail("Invalid setup");

    const s = parsed.data;
    if (s.mode !== turn.mode) return fail("Wrong mode");
    if (s.mode === "WHAT") {
      const answer = turn.words?.[s.wordIndex];
      if (!answer) return fail("Invalid word");
      if (!isClean(s.clue)) return fail("Clue not allowed");
      if (clueLeaksAnswer(s.clue, answer))
        return fail("Your clue contains the answer");

      turn.answer = answer;
      turn.clue = s.clue;
      turn.wordLengths = answer
        .trim()
        .split(/\s+/)
        .map((w) => Array.from(w).length);
      room.usedWords.add(answer);
    } else if (s.mode === "WHEN") {
      if (toUnits(s.date, s.precision) === null) return fail("Invalid date");
      if (!isClean(s.clue)) return fail("Clue not allowed");
      if (s.clue.includes(s.date.slice(0, 4)))
        return fail("Your clue contains the year");

      turn.answer = s.date;
      turn.precision = s.precision;
      turn.clue = s.clue;
    } else if (s.mode === "WHERE") {
      const country = COUNTRY_BY_CODE.get(s.country);
      if (!country) return fail("Unknown country");

      turn.answer = country.name;
      turn.flagCode = country.code;
      turn.accepted = [country.name, ...country.aliases];
      turn.wordLengths = country.name
        .split(/\s+/)
        .map((w) => Array.from(w).length);
    } else {
      return fail("This mode is not available yet");
    }

    this.beginGuessing(room);
    return OK;
  }

  submitGuess(room: Room, playerId: string, payload: unknown): Result<object> {
    const turn = room.turn;
    if (room.phase !== "GUESSING" || !turn?.answer)
      return fail("Not accepting guesses");
    if (playerId === turn.setterId) return fail("The setter cannot guess");
    if (turn.mode === "WHEN")
      return this.submitWhenGuess(room, turn, playerId, payload);
    if (turn.solved.has(playerId)) return fail("You already solved this one");

    const parsed = guessSchema.safeParse(payload);
    if (!parsed.success || typeof parsed.data !== "string")
      return fail("Letters only");
    const guess = parsed.data;

    const accepted = turn.accepted ?? [turn.answer];
    if (isCorrectAny(guess, accepted)) {
      const timeLeft =
        ((room.endsAt ?? Date.now()) - Date.now()) / turn.guessMs;
      const pts = this.guesserScore(room, timeLeft);
      turn.solved.set(playerId, pts);
      room.players.get(playerId)!.score += pts;
      this.feed(room, { playerId, kind: "correct" }); // no text: never reveals the answer
      if (!this.checkProgress(room)) this.io.broadcast(room);
    } else if (isCloseAny(guess, accepted)) {
      // Private only: showing it publicly would leak a near-copy of the answer
      this.io.toPlayer(room, playerId, S2C.FEED_ENTRY, {
        id: newId(),
        playerId,
        kind: "guess",
        text: guess,
      } satisfies FeedEntry);
      this.io.toPlayer(room, playerId, S2C.GUESS_CLOSE);
    } else {
      this.feed(room, { playerId, kind: "guess", text: guess });
    }
    return OK;
  }

  private submitWhenGuess(
    room: Room,
    turn: ServerTurn,
    playerId: string,
    payload: unknown,
  ): Result<object> {
    if (turn.solved.has(playerId)) return fail("You already solved this one");
    const parsed = guessSchema.safeParse(payload);
    if (!parsed.success || typeof parsed.data === "string")
      return fail("Pick a date");

    const precision = turn.precision!;
    const { date } = parsed.data;
    const guess = toUnits(date, precision);
    if (guess === null) return fail("Invalid date");

    const answer = toUnits(turn.answer!, precision)!;
    const c = closeness(guess, answer, precision);
    const timeLeft = ((room.endsAt ?? Date.now()) - Date.now()) / turn.guessMs;

    // Keep the closest date and the highest score (locked = best guess so far)
    const prev = turn.locked.get(playerId);
    const points = Math.max(
      Math.round(this.guesserScore(room, timeLeft) * c),
      prev?.points ?? 0,
    );
    turn.locked.set(
      playerId,
      !prev || c > prev.closeness
        ? { date, closeness: c, points }
        : { ...prev, points },
    );

    if (guess === answer) {
      turn.solved.set(playerId, points);
      this.feed(room, { playerId, kind: "correct" });
      if (!this.checkProgress(room)) this.io.broadcast(room);
    } else {
      this.feed(room, { playerId, kind: "guess", text: date });
      if (Math.abs(guess - answer) === 1)
        this.io.toPlayer(room, playerId, S2C.GUESS_CLOSE);
    }
    return OK;
  }

  // Call after a player is kicked, removed, or disconnects
  onRosterChange(room: Room): void {
    if (!this.checkProgress(room)) this.io.broadcast(room);
  }

  // Guesser points for a correct answer, boosted in the final round
  private guesserScore(room: Room, timeLeft: number): number {
    const final = room.turn?.round === room.settings.rounds;
    const mult = final ? SCORING.FINAL_ROUND_MULTIPLIER : 1;
    return Math.round(guesserPoints(timeLeft) * mult);
  }

  // Setter turns their dealt WHAT/WHEN/WHERE into WHO, using the prepared card
  swapWho(room: Room, playerId: string): Result<object> {
    if (room.phase !== "SETUP" || room.turn?.setterId !== playerId)
      return fail("Not your setup");
    if (!this.canSwap(room)) return fail("You cannot swap this turn");
    this.beginWho(room);
    return OK;
  }

  private canSwap(room: Room): boolean {
    const t = room.turn;
    const p = t && room.players.get(t.setterId);
    return (
      !!t &&
      !!p &&
      t.round === 1 &&
      t.mode !== "WHO" &&
      p.hasCard &&
      !p.whoUsed &&
      !!getCard(room.code, p.id)
    );
  }

  // The setter's private data is lost on refresh, so resend it after a rejoin
  resendPrivate(room: Room, playerId: string): void {
    const t = room.turn;
    if (room.phase === "SETUP" && t?.setterId === playerId) {
      this.io.toPlayer(room, playerId, S2C.TURN_DEALT, {
        mode: t.mode,
        words: t.words,
        canSwapWho: this.canSwap(room),
      } satisfies TurnPrivate);
    }
  }

  // ---------- phase transitions ----------

  private setPhase(
    room: Room,
    phase: Room["phase"],
    ms: number | null,
    onEnd?: () => void,
  ) {
    clearTimers(room); // each phase owns all timers; this also cancels hint timers
    room.phase = phase;
    room.endsAt = ms === null ? null : Date.now() + ms;
    if (ms !== null && onEnd) addTimer(room, ms, onEnd);
  }

  // Returns true if it advanced the game (and already broadcast)
  private checkProgress(room: Room): boolean {
    if (room.phase === "CARD_PREP") {
      const waiting = [...room.players.values()].some(
        (p) => p.connected && !p.cardDone,
      );
      if (!waiting) {
        this.nextTurn(room);
        return true;
      }
    } else if (room.phase === "GUESSING" && this.allSolved(room)) {
      this.endGuessing(room);
      return true;
    }
    return false;
  }

  private allSolved(room: Room): boolean {
    const t = room.turn;
    if (!t) return false;
    const guessers = [...room.players.values()].filter(
      (p) => p.id !== t.setterId && p.connected,
    );
    return guessers.length > 0 && guessers.every((p) => t.solved.has(p.id));
  }

  private nextTurn(room: Room): void {
    if (room.turn?.mode === "WHO") deleteCard(room.code, room.turn.setterId); // card is spent
    room.result = null;
    room.turn = null;
    room.turnIndex++;

    // Skip slots of players who left the room
    while (
      room.turnIndex < room.schedule.length &&
      !room.players.has(room.schedule[room.turnIndex])
    ) {
      room.turnIndex++;
    }
    if (
      room.turnIndex >= room.schedule.length ||
      room.players.size < LIMITS.PLAYERS_MIN
    ) {
      return this.podium(room);
    }

    const setter = room.players.get(room.schedule[room.turnIndex])!;
    if (!setter.connected) return this.nextTurn(room); // dropped setter: skip, no penalty

    const lastRoundStart = room.schedule.length - room.roundSize;
    const autoWho =
      room.turnIndex >= lastRoundStart &&
      setter.hasCard &&
      !setter.whoUsed &&
      !!getCard(room.code, setter.id);
    const mode: Mode = autoWho ? "WHO" : DEALABLE[randomInt(DEALABLE.length)];
    const words =
      mode === "WHAT"
        ? pickWords(new Set([...room.usedWords, ...recentWords()]))
        : undefined;
    if (words) rememberWords(words);
    room.turn = {
      index: room.turnIndex,
      round: Math.floor(room.turnIndex / room.roundSize) + 1,
      setterId: setter.id,
      mode,
      words,
      guessMs: 0,
      eligible: 0,
      solved: new Map(),
      revealed: new Set(),
      locked: new Map(),
    };

    this.setPhase(room, "TURN_DEAL", TIMERS.DEAL_MS, () =>
      this.afterDeal(room),
    );
    this.io.broadcast(room);
  }

  private beginSetup(room: Room): void {
    const turn = room.turn!;
    this.setPhase(room, "SETUP", room.settings.setupSeconds * 1000, () =>
      this.setupTimeout(room),
    );
    this.io.toPlayer(room, turn.setterId, S2C.TURN_DEALT, {
      mode: turn.mode,
      words: turn.words,
      canSwapWho: this.canSwap(room),
    } satisfies TurnPrivate);
    this.io.broadcast(room);
  }

  private afterDeal(room: Room): void {
    if (room.turn?.mode === "WHO") this.beginWho(room);
    else this.beginSetup(room);
  }

  // WHO has no setup step: the card already holds the photo and the answer
  private beginWho(room: Room): void {
    const turn = room.turn!;
    const setter = room.players.get(turn.setterId);
    const card = getCard(room.code, turn.setterId);
    if (!setter || !card) return this.nextTurn(room); // card vanished: skip, no penalty

    turn.mode = "WHO";
    turn.words = undefined;
    turn.answer = card.answer;
    turn.wordLengths = card.answer
      .trim()
      .split(/\s+/)
      .map((w) => Array.from(w).length);
    turn.photoStage = 0;
    setter.hasCard = false;
    setter.whoUsed = true;
    this.beginGuessing(room);
  }

  private unlockPhoto(room: Room, stage: number): void {
    const t = room.turn;
    if (room.phase !== "GUESSING" || t?.mode !== "WHO") return;
    t.photoStage = stage;
    this.io.broadcast(room);
  }

  private setupTimeout(room: Room): void {
    const turn = room.turn!;
    const setter = room.players.get(turn.setterId);
    const deltas: Record<string, number> = {};

    // Penalty only if they were actually there and just too slow
    if (setter?.connected) {
      setter.score += SCORING.SETTER_PENALTY_TIMEOUT;
      deltas[setter.id] = SCORING.SETTER_PENALTY_TIMEOUT;
    }
    this.reveal(room, {
      answer: "",
      solvedBy: [],
      deltas,
      setterTimedOut: true,
    });
  }

  private beginGuessing(room: Room): void {
    const turn = room.turn!;
    const ms = room.settings.guessSeconds * 1000;
    turn.guessMs = ms;
    turn.eligible = [...room.players.keys()].filter(
      (id) => id !== turn.setterId,
    ).length;

    this.setPhase(room, "GUESSING", ms, () => this.endGuessing(room));
    if (turn.mode !== "WHEN") {
      for (const fraction of HINTS.LETTER_REVEAL_AT) {
        addTimer(room, ms * fraction, () => this.revealLetter(room));
      }
    }
    if (turn.mode === "WHO") {
      HINTS.PHOTO_UNLOCK_AT.forEach((fraction, stage) => {
        if (stage > 0)
          addTimer(room, ms * fraction, () => this.unlockPhoto(room, stage));
      });
    }
    this.io.broadcast(room);
  }

  private revealLetter(room: Room): void {
    const t = room.turn;
    if (room.phase !== "GUESSING" || !t?.answer) return;
    const count = Array.from(t.answer.replace(/\s+/g, "")).length;
    if (t.revealed.size >= count - 1) return; // always leave at least one blank
    let i: number;
    do {
      i = randomInt(count);
    } while (t.revealed.has(i));
    t.revealed.add(i);
    this.io.broadcast(room);
  }

  private endGuessing(room: Room): void {
    const turn = room.turn!;
    const deltas: Record<string, number> = {};
    for (const [id, g] of turn.locked) {
      const player = room.players.get(id);
      if (!player) continue;
      player.score += g.points;
      deltas[id] = g.points;
      if (g.closeness >= WHEN.SOLVED_MIN_CLOSENESS)
        turn.solved.set(id, g.points);
    }
    for (const [id, pts] of turn.solved) deltas[id] = pts;

    const setter = room.players.get(turn.setterId);
    if (setter) {
      const d = setterPoints(turn.solved.size, turn.eligible);
      setter.score += d;
      deltas[setter.id] = d;
    }

    const card =
      turn.mode === "WHO" ? getCard(room.code, turn.setterId) : undefined;
    const fullId = card?.stageIds[card.stageIds.length - 1];

    this.reveal(room, {
      answer: turn.answer ?? "",
      solvedBy: [...turn.solved.keys()],
      deltas,
      whenGuesses: [...turn.locked].map(([playerId, g]) => ({
        playerId,
        date: g.date,
        closeness: g.closeness,
      })),
      fullPhotoUrl: fullId ? photoPath(fullId) : undefined,
    });
  }

  private reveal(room: Room, result: TurnResult): void {
    room.result = result;
    this.setPhase(room, "REVEAL", TIMERS.REVEAL_MS, () => this.nextTurn(room));
    this.io.broadcast(room);
  }

  private podium(room: Room): void {
    deleteRoomCards(room.code);
    room.turn = null;
    room.result = null;
    this.setPhase(room, "PODIUM", null);
    this.io.broadcast(room);
  }

  private feed(room: Room, entry: Omit<FeedEntry, "id">): void {
    this.io.toRoom(room, S2C.FEED_ENTRY, {
      id: newId(),
      ...entry,
    } satisfies FeedEntry);
  }
}
