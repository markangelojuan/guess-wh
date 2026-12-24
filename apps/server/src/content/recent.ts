import { WORDS } from './words'

// Words offered recently on this server, across all rooms and games.
// Sized from the bank (a third of it) so it can never exclude everything.
const MAX_RECENT = Math.floor(WORDS.length / 3)
const recent: string[] = []

export const recentWords = (): string[] => recent

export function rememberWords(words: string[]): void {
  for (const w of words) if (!recent.includes(w)) recent.push(w)
  while (recent.length > MAX_RECENT) recent.shift()
}