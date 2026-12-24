export const PHASES = [
  "LOBBY",
  "CARD_PREP",
  "TURN_DEAL",
  "SETUP",
  "GUESSING",
  "REVEAL",
  "PODIUM",
] as const;
export type Phase = (typeof PHASES)[number];

export const MODES = ["WHO", "WHAT", "WHERE", "WHEN"] as const;
export type Mode = (typeof MODES)[number];

export type WhenPrecision = "year" | "month" | "day";

export interface Player {
  id: string;
  nickname: string;
  avatar: string;
  isHost: boolean;
  connected: boolean;
  score: number;
  hasCard: boolean; // WHO card prepared
  cardDone: boolean; // pressed ready or skip during CARD_PREP
  whoUsed: boolean;
}

export interface RoomSettings {
  rounds: number;
  setupSeconds: number;
  guessSeconds: number;
}

export interface WhenGuessResult {
  playerId: string;
  date: string;
  closeness: number; // 0..1
}

// What guessers are allowed to see during a turn (never the answer)
export interface PublicTurn {
  index: number;
  round: number;
  totalTurns: number;
  setterId: string;
  mode: Mode; // the dealt type is public, the answer never is
  solvedIds: string[];
  clue?: string;
  wordLengths?: number[]; // blanks, one number per word
  // index into the answer's letters (spaces excluded) -> letter
  revealedLetters?: Record<number, string>;
  photoUrl?: string; // only the currently unlocked stage
  photoStage?: number;
  flagCode?: string; // WHERE: ISO code of the flag to show
  whenPrecision?: WhenPrecision;
}

export interface TurnResult {
  answer: string; // full answer shown at reveal
  fullPhotoUrl?: string;
  solvedBy: string[];
  deltas: Record<string, number>; // playerId -> points gained this turn
  setterTimedOut?: boolean;
  whenGuesses?: WhenGuessResult[];
}

export interface TurnPrivate {
  mode: Mode;
  words?: string[]; // WHAT: three options to choose from
  canSwapWho?: boolean; // setter has an unused WHO card and this turn isn't WHO yet
}

export interface FeedEntry {
  id: string;
  playerId: string;
  kind: "guess" | "correct" | "system";
  text?: string; // omitted for 'correct'
}

export interface RoomSnapshot {
  code: string;
  phase: Phase;
  settings: RoomSettings;
  players: Player[];
  turnOrder: string[];
  turn?: PublicTurn;
  result?: TurnResult;
  endsAt?: number; // server timestamp (ms) when the current phase ends
  serverNow: number; // server clock at send time, used to correct client clock skew
}
