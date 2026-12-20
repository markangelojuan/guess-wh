import type { RoomSnapshot } from '@guess-wh/shared'
import type { Room } from './types'

// Strips secrets (token, socketId, timers) before anything goes to clients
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
  }
}