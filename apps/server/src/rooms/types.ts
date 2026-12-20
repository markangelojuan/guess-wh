import type { Phase, Player, RoomSettings } from '@guess-wh/shared'

export interface ServerPlayer extends Omit<Player, 'isHost'> {
  token: string // secret, never sent in snapshots
  socketId: string | null
  graceTimer?: NodeJS.Timeout
}

export interface Room {
  code: string
  phase: Phase
  settings: RoomSettings
  players: Map<string, ServerPlayer> // insertion order = join order
  hostId: string
  turnOrder: string[]
  createdAt: number
}

export type Result<T> = ({ ok: true } & T) | { ok: false; error: string }