import type {
  Mode,
  Phase,
  Player,
  RoomSettings,
  TurnResult,
  WhenPrecision,
} from "@guess-wh/shared";

export interface ServerPlayer extends Omit<Player, "isHost"> {
  token: string; // secret, never sent in snapshots
  socketId: string | null;
  graceTimer?: NodeJS.Timeout;
}

// Everything about the current turn, including secrets. Never send this directly.
export interface ServerTurn {
  index: number;
  round: number;
  setterId: string;
  mode: Mode;
  words?: string[]; // WHAT options, setter only
  answer?: string;
  clue?: string;
  wordLengths?: number[];
  guessMs: number;
  eligible: number; // how many players could guess (for the setter's solve ratio)
  solved: Map<string, number>; // playerId -> points earned
  revealed: Set<number>; // hint letter positions
  precision?: WhenPrecision;
  locked: Map<string, { date: string; closeness: number; points: number }>; // WHEN guesses
  photoStage?: number; // WHO: currently unlocked stage
  flagCode?: string; // WHERE: ISO code of the flag shown
  accepted?: string[]; // WHERE: country name plus aliases
}

export interface Room {
  code: string;
  phase: Phase;
  settings: RoomSettings;
  players: Map<string, ServerPlayer>; // insertion order = join order
  hostId: string;
  turnOrder: string[];
  createdAt: number;

  // game state
  schedule: string[]; // setter id for every turn, in order
  roundSize: number; // players at game start, used to compute the round number
  turnIndex: number;
  turn: ServerTurn | null;
  result: TurnResult | null;
  endsAt: number | null;
  timers: NodeJS.Timeout[];
  usedWords: Set<string>;
}

export type Result<T> = ({ ok: true } & T) | { ok: false; error: string };
