import Fastify from 'fastify'
import cors from '@fastify/cors'
import { Server, type Socket } from 'socket.io'
import {
  C2S, S2C, createSchema, joinSchema,
} from '@guess-wh/shared'
import { RoomManager } from './rooms/RoomManager'
import { toSnapshot } from './rooms/snapshot'
import type { Room, ServerPlayer } from './rooms/types'

const PORT = Number(process.env.PORT ?? 3001)

const app = Fastify({ logger: false })
await app.register(cors, { origin: true })
app.get('/health', async () => ({ ok: true }))

const io = new Server(app.server, { cors: { origin: true } })
const rooms = new RoomManager()

type Ack = (res: unknown) => void
const reply = (cb: unknown, data: unknown) => {
  if (typeof cb === 'function') (cb as Ack)(data)
}

const broadcast = (room: Room) => {
  io.to(room.code).emit(S2C.ROOM_STATE, toSnapshot(room))
}

function context(socket: Socket): { room: Room; player: ServerPlayer } | null {
  const room = rooms.get(socket.data.roomCode ?? '')
  const player = room?.players.get(socket.data.playerId ?? '')
  return room && player ? { room, player } : null
}

function attach(socket: Socket, room: Room, player: ServerPlayer) {
  socket.data.roomCode = room.code
  socket.data.playerId = player.id
  socket.join(room.code)
}

io.on('connection', (socket) => {
  socket.on(C2S.ROOM_CREATE, (payload, cb) => {
    const parsed = createSchema.safeParse(payload)
    if (!parsed.success) return reply(cb, { ok: false, error: 'Invalid input' })

    const res = rooms.createRoom(parsed.data.nickname, parsed.data.avatar, socket.id)
    if (!res.ok) return reply(cb, res)

    attach(socket, res.room, res.player)
    reply(cb, { ok: true, code: res.room.code, playerId: res.player.id, token: res.player.token })
    broadcast(res.room)
  })

  socket.on(C2S.ROOM_JOIN, (payload, cb) => {
    const parsed = joinSchema.safeParse(payload)
    if (!parsed.success) return reply(cb, { ok: false, error: 'Invalid input' })

    const { code, nickname, avatar } = parsed.data
    const res = rooms.join(code, nickname, avatar, socket.id)
    if (!res.ok) return reply(cb, res)

    attach(socket, res.room, res.player)
    reply(cb, { ok: true, code: res.room.code, playerId: res.player.id, token: res.player.token })
    broadcast(res.room)
  })

  socket.on(C2S.ROOM_REJOIN, (payload, cb) => {
    const { code, token } = (payload ?? {}) as { code?: string; token?: string }
    if (typeof code !== 'string' || typeof token !== 'string') {
      return reply(cb, { ok: false, error: 'Invalid input' })
    }
    const res = rooms.rejoin(code, token, socket.id)
    if (!res.ok) return reply(cb, res)

    attach(socket, res.room, res.player)
    reply(cb, { ok: true, code: res.room.code, playerId: res.player.id, token: res.player.token })
    broadcast(res.room)
  })

  socket.on(C2S.SETTINGS_UPDATE, (payload, cb) => {
    const ctx = context(socket)
    if (!ctx) return reply(cb, { ok: false, error: 'Not in a room' })
    const res = rooms.updateSettings(ctx.room, ctx.player.id, payload)
    reply(cb, res)
    if (res.ok) broadcast(ctx.room)
  })

  socket.on(C2S.ROOM_KICK, (payload, cb) => {
    const ctx = context(socket)
    if (!ctx) return reply(cb, { ok: false, error: 'Not in a room' })
    const targetId = (payload as { playerId?: string } | null)?.playerId
    if (typeof targetId !== 'string') return reply(cb, { ok: false, error: 'Invalid input' })

    const res = rooms.kick(ctx.room, ctx.player.id, targetId)
    if (!res.ok) return reply(cb, res)

    if (res.target.socketId) {
      const targetSocket = io.sockets.sockets.get(res.target.socketId)
      targetSocket?.emit(S2C.ROOM_KICKED)
      targetSocket?.leave(ctx.room.code)
      if (targetSocket) targetSocket.data = {}
    }
    reply(cb, { ok: true })
    broadcast(ctx.room)
  })

  socket.on(C2S.ROOM_CLOSE, (_payload, cb) => {
    const ctx = context(socket)
    if (!ctx) return reply(cb, { ok: false, error: 'Not in a room' })
    const res = rooms.close(ctx.room, ctx.player.id)
    if (!res.ok) return reply(cb, res)

    io.to(ctx.room.code).emit(S2C.ROOM_CLOSED)
    io.in(ctx.room.code).socketsLeave(ctx.room.code)
    reply(cb, { ok: true })
  })

  socket.on('disconnect', () => {
    const ctx = context(socket)
    if (!ctx) return
    const { room, player } = ctx

    rooms.markDisconnected(player, () => {
      if (rooms.removePlayer(room, player.id)) broadcast(room)
    })
    broadcast(room)
  })
})

await app.listen({ port: PORT, host: '0.0.0.0' })
console.log(`server listening on http://localhost:${PORT}`)