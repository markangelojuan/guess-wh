import { z } from 'zod'
import { ANSWER_CHARS_REGEX, LIMITS, TIMERS } from './constants'
import { MODES } from './types'

const seconds = z.number().int()
  .min(TIMERS.TURN_SECONDS_MIN).max(TIMERS.TURN_SECONDS_MAX)

export const nicknameSchema = z.string().trim().min(1).max(LIMITS.NICKNAME_MAX)
export const clueSchema = z.string().trim().min(1).max(LIMITS.CLUE_MAX)
export const letterAnswerSchema = z.string().trim().min(1)
  .max(LIMITS.ANSWER_MAX).regex(ANSWER_CHARS_REGEX)

export const cardFormSchema = z.object({
  code: z.string().length(LIMITS.ROOM_CODE_LENGTH),
  playerId: z.string().min(1),
  token: z.string().min(1),
  answer: letterAnswerSchema,
})

export const roomSettingsSchema = z.object({
  rounds: z.number().int().min(LIMITS.ROUNDS_MIN).max(LIMITS.ROUNDS_MAX),
  setupSeconds: seconds,
  guessSeconds: seconds,
})

export const joinSchema = z.object({
  code: z.string().length(LIMITS.ROOM_CODE_LENGTH),
  nickname: nicknameSchema,
  avatar: z.string().max(64),
})

export const setupSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('WHAT'), wordIndex: z.number().int().min(0).max(2), clue: clueSchema }),
  z.object({ mode: z.literal('WHEN'), date: z.string(), precision: z.enum(['year', 'month', 'day']), clue: clueSchema }),
  z.object({ mode: z.literal('WHERE'), lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), clue: clueSchema.optional() }),
  z.object({ mode: z.literal('WHO') }), // uses the prepared card
])

export const guessSchema = z.union([
  letterAnswerSchema, // WHAT / WHERE / WHO
  z.object({ date: z.string() }), // WHEN
])

export type Setup = z.infer<typeof setupSchema>
export type JoinPayload = z.infer<typeof joinSchema>

export const createSchema = z.object({
  nickname: nicknameSchema,
  avatar: z.string().max(64),
})

export type CreatePayload = z.infer<typeof createSchema>