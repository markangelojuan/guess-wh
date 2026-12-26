import { motion } from 'motion/react'
import { useEffect, useRef, type Key } from 'react'
import type { RoomSnapshot } from '@guess-wh/shared'

export interface FeedItem {
  key: Key
  playerId: string
  correct: boolean
  text?: string
}

interface Props {
  items: FeedItem[]
  players: RoomSnapshot['players']
  myId: string
}

export default function GuessFeed({ items, players, myId }: Props) {
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [items.length])

  return (
    <ul
      ref={listRef}
      aria-live="polite"
      className="h-48 space-y-2 overflow-y-auto overscroll-contain rounded-2xl bg-slate-900 p-3 text-sm"
    >
      {items.length === 0 && <li className="pt-16 text-center text-slate-500">💭 Guesses will show up here…</li>}
      {items.map((item) => {
        const player = players.find((p) => p.id === item.playerId)
        const name = player?.nickname ?? '???'
        const mine = item.playerId === myId
        return (
          <motion.li
            key={item.key}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={
              item.correct
                ? 'rounded-full bg-green-400/15 px-3 py-1.5 text-center font-bold text-green-400'
                : `flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`
            }
          >
            {item.correct ? (
              <>🎉 {name} guessed it!</>
            ) : (
              <>
                <span aria-hidden className="text-xl">{player?.avatar}</span>
                <span className={`max-w-[75%] rounded-2xl px-3 py-1.5 break-words ${mine ? 'bg-brand-500 text-white' : 'bg-slate-800'}`}>
                  <span className="block text-xs font-bold opacity-70">{name}</span>
                  {item.text}
                </span>
              </>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}