import { randomBytes } from 'node:crypto'

// In-memory only. Originals are never kept, only the processed stages.
export interface Card {
  answer: string
  stageIds: string[] // stage 0 = most blurred ... last = sharp
}

const cards = new Map<string, Card>() // `${roomCode}:${playerId}` -> card
const photos = new Map<string, Buffer>() // random id -> jpeg

const key = (room: string, player: string) => `${room}:${player}`
const randomId = () => randomBytes(16).toString('hex')

export const photoPath = (id: string) => `/photo/${id}`

export function saveCard(room: string, player: string, answer: string, stages: Buffer[]): void {
  deleteCard(room, player) // re-upload replaces the old card
  const stageIds = stages.map((buf) => {
    const id = randomId()
    photos.set(id, buf)
    return id
  })
  cards.set(key(room, player), { answer, stageIds })
}

export const getCard = (room: string, player: string) => cards.get(key(room, player))
export const getPhoto = (id: string) => photos.get(id)

export function deleteCard(room: string, player: string): void {
  const card = cards.get(key(room, player))
  if (!card) return
  for (const id of card.stageIds) photos.delete(id)
  cards.delete(key(room, player))
}

export function deleteRoomCards(room: string): void {
  for (const k of [...cards.keys()]) {
    if (k.startsWith(`${room}:`)) {
      const [, player] = k.split(':')
      deleteCard(room, player)
    }
  }
}