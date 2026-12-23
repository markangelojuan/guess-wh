import { randomInt, randomUUID } from 'node:crypto'
import { LIMITS } from '@guess-wh/shared'

// No 0/O/1/I/L
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function generateRoomCode(): string {
  let code = ''
  for (let i = 0; i < LIMITS.ROOM_CODE_LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)]
  }
  return code
}

export const newId = () => randomUUID()
export const newToken = () => randomUUID()