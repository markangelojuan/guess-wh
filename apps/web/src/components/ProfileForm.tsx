import { useState, type ReactNode } from 'react'
import { LIMITS } from '@guess-wh/shared'
import { AVATARS } from '../avatars'

interface Props {
  submitLabel: string
  busy?: boolean
  error?: string | null
  children?: ReactNode
  onSubmit: (nickname: string, avatar: string) => void
}

export default function ProfileForm({ submitLabel, busy, error, children, onSubmit }: Props) {
  const [nickname, setNickname] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (nickname.trim()) onSubmit(nickname.trim(), avatar)
      }}
    >
      {children}

      <input
        className="w-full rounded-lg bg-slate-800 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
        placeholder="Nickname"
        maxLength={LIMITS.NICKNAME_MAX}
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
      />

      <div className="grid grid-cols-6 gap-2">
        {AVATARS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAvatar(a)}
            className={`rounded-lg p-2 text-2xl ${
              avatar === a ? 'bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={busy || !nickname.trim()}
        className="w-full rounded-lg bg-blue-600 py-2 font-semibold hover:bg-blue-500 disabled:opacity-50"
      >
        {busy ? 'Please wait…' : submitLabel}
      </button>
    </form>
  )
}