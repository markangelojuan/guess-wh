// Minimal placeholder blocklist for now
const BLOCKED = ['badword1', 'badword2']

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')

export function isClean(text: string): boolean {
  const n = normalize(text)
  return !BLOCKED.some((w) => n.includes(w))
}