import {
  LIMITS,
  TIMERS,
  roomSettingsSchema,
  type RoomSettings,
} from "@guess-wh/shared";
import { generateRoomCode, newId, newToken } from "../utils/ids";
import { isClean } from "../utils/filter";
import type { Result, Room, ServerPlayer } from "./types";
import { clearTimers } from "../game/timers";

const DEFAULT_SETTINGS: RoomSettings = {
  rounds: LIMITS.ROUNDS_MIN,
  setupSeconds: TIMERS.SETUP_SECONDS_DEFAULT,
  guessSeconds: TIMERS.GUESS_SECONDS_DEFAULT,
};

export class RoomManager {
  private rooms = new Map<string, Room>();

  get(code: string): Room | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  createRoom(
    nickname: string,
    avatar: string,
    socketId: string,
  ): Result<{ room: Room; player: ServerPlayer }> {
    if (!isClean(nickname)) return { ok: false, error: "Nickname not allowed" };

    let code = generateRoomCode();
    while (this.rooms.has(code)) code = generateRoomCode();

    const player = this.makePlayer(nickname, avatar, socketId);
    const room: Room = {
      code,
      phase: "LOBBY",
      settings: { ...DEFAULT_SETTINGS },
      players: new Map([[player.id, player]]),
      hostId: player.id,
      turnOrder: [],
      createdAt: Date.now(),
      phaseStartedAt: Date.now(),
      schedule: [],
      roundSize: 0,
      turnIndex: -1,
      turn: null,
      result: null,
      endsAt: null,
      timers: [],
      usedWords: new Set(),
    };
    this.rooms.set(code, room);
    return { ok: true, room, player };
  }

  join(
    code: string,
    nickname: string,
    avatar: string,
    socketId: string,
  ): Result<{ room: Room; player: ServerPlayer }> {
    const room = this.get(code);
    if (!room) return { ok: false, error: "Room not found" };
    if (room.phase !== "LOBBY")
      return { ok: false, error: "Game already started" };
    if (room.players.size >= LIMITS.PLAYERS_MAX)
      return { ok: false, error: "Room is full" };
    if (!isClean(nickname)) return { ok: false, error: "Nickname not allowed" };

    const taken = [...room.players.values()].some(
      (p) => p.nickname.toLowerCase() === nickname.toLowerCase(),
    );
    if (taken) return { ok: false, error: "Nickname already taken" };

    const player = this.makePlayer(nickname, avatar, socketId);
    room.players.set(player.id, player);
    return { ok: true, room, player };
  }

  rejoin(
    code: string,
    token: string,
    socketId: string,
  ): Result<{ room: Room; player: ServerPlayer }> {
    const room = this.get(code);
    if (!room) return { ok: false, error: "Room not found" };
    const player = [...room.players.values()].find((p) => p.token === token);
    if (!player) return { ok: false, error: "Seat no longer available" };

    clearTimeout(player.graceTimer);
    player.graceTimer = undefined;
    player.socketId = socketId;
    player.connected = true;
    return { ok: true, room, player };
  }

  // Called when a socket drops. Keeps the seat during the grace period.
  markDisconnected(player: ServerPlayer, onExpire: () => void): void {
    player.connected = false;
    player.socketId = null;
    clearTimeout(player.graceTimer);
    player.graceTimer = setTimeout(onExpire, TIMERS.REJOIN_GRACE_MS);
  }

  // Removes a player and reassigns host if needed.
  // Returns false if the room is now empty and was deleted.
  removePlayer(room: Room, playerId: string): boolean {
    const player = room.players.get(playerId);
    if (player) clearTimeout(player.graceTimer);
    room.players.delete(playerId);
    room.turnOrder = room.turnOrder.filter((id) => id !== playerId);

    if (room.players.size === 0) {
      clearTimers(room);
      this.rooms.delete(room.code);
      return false;
    }
    if (room.hostId === playerId) {
      const all = [...room.players.values()];
      room.hostId = (all.find((p) => p.connected) ?? all[0]).id;
    }
    return true;
  }

  kick(
    room: Room,
    hostId: string,
    targetId: string,
  ): Result<{ target: ServerPlayer }> {
    if (room.hostId !== hostId)
      return { ok: false, error: "Only the host can kick" };
    if (room.phase !== "LOBBY" && room.phase !== "CARD_PREP") {
      return { ok: false, error: "Can only kick before the game starts" };
    }
    if (targetId === hostId)
      return { ok: false, error: "Cannot kick yourself" };
    const target = room.players.get(targetId);
    if (!target) return { ok: false, error: "Player not found" };
    this.removePlayer(room, targetId);
    return { ok: true, target };
  }

  updateSettings(room: Room, hostId: string, input: unknown): Result<object> {
    if (room.hostId !== hostId)
      return { ok: false, error: "Only the host can change settings" };
    if (room.phase !== "LOBBY")
      return { ok: false, error: "Settings are locked" };
    const parsed = roomSettingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Invalid settings" };
    room.settings = parsed.data;
    return { ok: true };
  }

  close(room: Room, hostId: string): Result<object> {
    if (room.hostId !== hostId)
      return { ok: false, error: "Only the host can close the room" };
    clearTimers(room);
    for (const p of room.players.values()) clearTimeout(p.graceTimer);
    this.rooms.delete(room.code);
    return { ok: true };
  }

  // Podium -> lobby: same code, players and settings; game state starts fresh
  playAgain(room: Room, hostId: string): Result<object> {
    if (room.hostId !== hostId)
      return { ok: false, error: "Only the host can restart" };
    if (room.phase !== "PODIUM")
      return { ok: false, error: "The game is not over yet" };

    clearTimers(room);
    room.phase = "LOBBY";
    room.phaseStartedAt = Date.now();
    room.turnOrder = [];
    room.schedule = [];
    room.roundSize = 0;
    room.turnIndex = -1;
    room.turn = null;
    room.result = null;
    room.endsAt = null;
    room.usedWords.clear();
    for (const p of room.players.values()) {
      p.score = 0;
      p.hasCard = false;
      p.cardDone = false;
      p.whoUsed = false;
    }
    return { ok: true };
  }

  // Too old overall, or sitting in the lobby / on the podium with nothing happening
  expired(maxAgeMs: number, maxIdleMs: number): Room[] {
    const now = Date.now();
    return [...this.rooms.values()].filter((r) => {
      const idle = r.phase === "LOBBY" || r.phase === "PODIUM";
      return (
        now - r.createdAt > maxAgeMs ||
        (idle && now - r.phaseStartedAt > maxIdleMs)
      );
    });
  }

  destroy(room: Room): void {
    clearTimers(room);
    for (const p of room.players.values()) clearTimeout(p.graceTimer);
    this.rooms.delete(room.code);
  }

  private makePlayer(
    nickname: string,
    avatar: string,
    socketId: string,
  ): ServerPlayer {
    return {
      id: newId(),
      token: newToken(),
      socketId,
      nickname,
      avatar,
      connected: true,
      score: 0,
      hasCard: false,
      cardDone: false,
      whoUsed: false,
    };
  }
}
