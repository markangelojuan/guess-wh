import Fastify from "fastify";
import cors from "@fastify/cors";
import { Server, type Socket } from "socket.io";
import { C2S, S2C, createSchema, joinSchema } from "@guess-wh/shared";
import { GameEngine } from "./game/GameEngine";
import { RoomManager } from "./rooms/RoomManager";
import { toSnapshot } from "./rooms/snapshot";
import type { Result, Room, ServerPlayer } from "./rooms/types";
import { registerPhotoRoutes } from "./photos/routes";
import { deleteCard, deleteRoomCards } from "./photos/store";

const PORT = Number(process.env.PORT ?? 3001);

const app = Fastify({ logger: false });
await app.register(cors, { origin: true });
app.get("/health", async (request) => {
  console.log(
    `[health] ping at ${new Date().toISOString()} from ${request.headers["user-agent"]}`,
  );
  return { ok: true };
});

const io = new Server(app.server, { cors: { origin: true } });
const rooms = new RoomManager();

type Ack = (res: unknown) => void;
const reply = (cb: unknown, data: unknown) => {
  if (typeof cb === "function") (cb as Ack)(data);
};

const broadcast = (room: Room) => {
  io.to(room.code).emit(S2C.ROOM_STATE, toSnapshot(room));
};

await registerPhotoRoutes(app, {
  getRoom: (code) => rooms.get(code),
  onCardChange: broadcast,
});

const engine = new GameEngine({
  broadcast,
  toPlayer: (room, playerId, event, data) => {
    const sid = room.players.get(playerId)?.socketId;
    if (sid) io.to(sid).emit(event, data);
  },
  toRoom: (room, event, data) => io.to(room.code).emit(event, data),
});

type Ctx = { room: Room; player: ServerPlayer };

function context(socket: Socket): Ctx | null {
  const room = rooms.get(socket.data.roomCode ?? "");
  const player = room?.players.get(socket.data.playerId ?? "");
  return room && player ? { room, player } : null;
}

function attach(socket: Socket, room: Room, player: ServerPlayer) {
  socket.data.roomCode = room.code;
  socket.data.playerId = player.id;
  socket.join(room.code);
}

// Shortcut for events that need an existing room context and return a Result
function handle(
  socket: Socket,
  event: string,
  fn: (ctx: Ctx, payload: unknown) => Result<object>,
) {
  socket.on(event, (payload, cb) => {
    const ctx = context(socket);
    if (!ctx) return reply(cb, { ok: false, error: "Not in a room" });
    reply(cb, fn(ctx, payload));
  });
}

io.on("connection", (socket) => {
  socket.on(C2S.ROOM_CREATE, (payload, cb) => {
    const parsed = createSchema.safeParse(payload);
    if (!parsed.success)
      return reply(cb, { ok: false, error: "Invalid input" });

    const res = rooms.createRoom(
      parsed.data.nickname,
      parsed.data.avatar,
      socket.id,
    );
    if (!res.ok) return reply(cb, res);

    attach(socket, res.room, res.player);
    reply(cb, {
      ok: true,
      code: res.room.code,
      playerId: res.player.id,
      token: res.player.token,
    });
    broadcast(res.room);
  });

  socket.on(C2S.ROOM_JOIN, (payload, cb) => {
    const parsed = joinSchema.safeParse(payload);
    if (!parsed.success)
      return reply(cb, { ok: false, error: "Invalid input" });

    const { code, nickname, avatar } = parsed.data;
    const res = rooms.join(code, nickname, avatar, socket.id);
    if (!res.ok) return reply(cb, res);

    attach(socket, res.room, res.player);
    reply(cb, {
      ok: true,
      code: res.room.code,
      playerId: res.player.id,
      token: res.player.token,
    });
    broadcast(res.room);
  });

  socket.on(C2S.ROOM_REJOIN, (payload, cb) => {
    const { code, token } = (payload ?? {}) as {
      code?: string;
      token?: string;
    };
    if (typeof code !== "string" || typeof token !== "string") {
      return reply(cb, { ok: false, error: "Invalid input" });
    }
    const res = rooms.rejoin(code, token, socket.id);
    if (!res.ok) return reply(cb, res);

    attach(socket, res.room, res.player);
    reply(cb, {
      ok: true,
      code: res.room.code,
      playerId: res.player.id,
      token: res.player.token,
    });
    broadcast(res.room);
    engine.resendPrivate(res.room, res.player.id);
    engine.onRosterChange(res.room);
  });

  socket.on(C2S.SETTINGS_UPDATE, (payload, cb) => {
    const ctx = context(socket);
    if (!ctx) return reply(cb, { ok: false, error: "Not in a room" });
    const res = rooms.updateSettings(ctx.room, ctx.player.id, payload);
    reply(cb, res);
    if (res.ok) broadcast(ctx.room);
  });

  socket.on(C2S.ROOM_KICK, (payload, cb) => {
    const ctx = context(socket);
    if (!ctx) return reply(cb, { ok: false, error: "Not in a room" });
    const targetId = (payload as { playerId?: string } | null)?.playerId;
    if (typeof targetId !== "string")
      return reply(cb, { ok: false, error: "Invalid input" });

    const res = rooms.kick(ctx.room, ctx.player.id, targetId);
    if (!res.ok) return reply(cb, res);
    deleteCard(ctx.room.code, targetId);

    if (res.target.socketId) {
      const targetSocket = io.sockets.sockets.get(res.target.socketId);
      targetSocket?.emit(S2C.ROOM_KICKED);
      targetSocket?.leave(ctx.room.code);
      if (targetSocket) targetSocket.data = {};
    }
    reply(cb, { ok: true });
    engine.onRosterChange(ctx.room);
  });

  socket.on(C2S.ROOM_CLOSE, (_payload, cb) => {
    const ctx = context(socket);
    if (!ctx) return reply(cb, { ok: false, error: "Not in a room" });
    const res = rooms.close(ctx.room, ctx.player.id);
    if (!res.ok) return reply(cb, res);
    deleteRoomCards(ctx.room.code);

    io.to(ctx.room.code).emit(S2C.ROOM_CLOSED);
    io.in(ctx.room.code).socketsLeave(ctx.room.code);
    reply(cb, { ok: true });
  });

  // ---- game events ----
  handle(socket, C2S.GAME_START, ({ room, player }) =>
    engine.start(room, player.id),
  );
  handle(socket, C2S.CARD_READY, ({ room, player }) =>
    engine.finishCard(room, player.id, true),
  );
  handle(socket, C2S.CARD_SKIP, ({ room, player }) =>
    engine.finishCard(room, player.id, false),
  );
  handle(socket, C2S.TURN_SUBMIT_SETUP, ({ room, player }, p) =>
    engine.submitSetup(room, player.id, p),
  );
  handle(socket, C2S.TURN_SWAP_WHO, ({ room, player }) =>
    engine.swapWho(room, player.id),
  );
  handle(socket, C2S.GUESS_SUBMIT, ({ room, player }, p) =>
    engine.submitGuess(room, player.id, p),
  );
  handle(socket, C2S.ROOM_PLAY_AGAIN, ({ room, player }) => {
    const res = rooms.playAgain(room, player.id);
    if (res.ok) broadcast(room);
    return res;
  });

  socket.on("disconnect", () => {
    const ctx = context(socket);
    if (!ctx) return;
    const { room, player } = ctx;

    // Ignore a stale socket whose player already rejoined on a newer one
    if (player.socketId !== socket.id) return;

    rooms.markDisconnected(player, () => {
      const alive = rooms.removePlayer(room, player.id);
      deleteCard(room.code, player.id);
      if (alive) engine.onRosterChange(room);
      else deleteRoomCards(room.code);
    });
    engine.onRosterChange(room);
  });
});

// Safety net: force-close rooms that outlive any realistic game
const MAX_ROOM_AGE_MS = 8 * 60 * 60 * 1000;
const MAX_IDLE_MS = 60 * 60 * 1000;

setInterval(
  () => {
    for (const room of rooms.expired(MAX_ROOM_AGE_MS, MAX_IDLE_MS)) {
      io.to(room.code).emit(S2C.ROOM_CLOSED);
      io.in(room.code).socketsLeave(room.code);
      deleteRoomCards(room.code);
      rooms.destroy(room);
    }
  },
  10 * 60 * 1000,
).unref();

await app.listen({ port: PORT, host: "0.0.0.0" });
console.log(`server listening on http://localhost:${PORT}`);
