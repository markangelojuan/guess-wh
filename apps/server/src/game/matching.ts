import { MATCHING } from '@guess-wh/shared'

// Lowercase, strip accents, keep letters only (spaces, hyphens, apostrophes vanish)
export const normalize = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}]/gu, '')

export const isCorrect = (guess: string, answer: string) =>
  normalize(guess) === normalize(answer)

function editDistance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]
      prev[j] = Math.min(
        prev[j] + 1,
        prev[j - 1] + 1,
        diag + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
      diag = tmp
    }
  }
  return prev[b.length]
}

// Near miss that triggers the private "so close!" nudge
export function isClose(guess: string, answer: string): boolean {
  const a = normalize(answer)
  const g = normalize(guess)
  if (a.length < MATCHING.CLOSE_MIN_LENGTH || g === a) return false
  return editDistance(g, a) <= MATCHING.CLOSE_MAX_DISTANCE
}

// True if the clue gives the answer away
export function clueLeaksAnswer(clue: string, answer: string): boolean {
  const a = normalize(answer)
  if (a.length >= 5) return normalize(clue).includes(a) // catches "pi zza", "pizza-s"
  const tokens = clue.split(/[^\p{L}]+/u).map(normalize)
  return tokens.includes(a) // short answers: whole-word match only
}

// WHERE: a country is accepted under its name or any alias
export const isCorrectAny = (guess: string, answers: string[]) =>
  answers.some((a) => isCorrect(guess, a))

export const isCloseAny = (guess: string, answers: string[]) =>
  !isCorrectAny(guess, answers) && answers.some((a) => isClose(guess, a))