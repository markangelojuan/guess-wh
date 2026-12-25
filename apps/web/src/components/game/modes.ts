export const MODES = {
  WHAT: { icon: '💬', label: 'WHAT' },
  WHEN: { icon: '📅', label: 'WHEN' },
  WHO: { icon: '🧑', label: 'WHO' },
  WHERE: { icon: '🚩', label: 'WHERE' },
} as const

export type Mode = keyof typeof MODES