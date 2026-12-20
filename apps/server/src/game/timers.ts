import type { Room } from '../rooms/types'

export function clearTimers(room: Room): void {
  for (const t of room.timers) clearTimeout(t)
  room.timers = []
}

export function addTimer(room: Room, ms: number, fn: () => void): void {
  room.timers.push(setTimeout(fn, ms))
}