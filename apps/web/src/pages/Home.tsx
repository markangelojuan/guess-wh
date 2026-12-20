import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LIMITS } from '@guess-wh/shared'
import ProfileForm from '../components/ProfileForm'
import { useGame } from '../store/game'

export default function Home() {
  const navigate = useNavigate()
  const { snapshot, notice, dismissNotice, create, join } = useGame()
  const [mode, setMode] = useState<'create' | 'join'>('create')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Auto-rejoin succeeded: go straight back to the room
  useEffect(() => {
    if (snapshot) navigate(`/room/${snapshot.code}`, { replace: true })
  }, [snapshot, navigate])

  async function submit(nickname: string, avatar: string) {
    setBusy(true)
    setError(null)
    const res = mode === 'create' ? await create(nickname, avatar) : await join(code, nickname, avatar)
    setBusy(false)
    if (res.ok) navigate(`/room/${res.code}`)
    else setError(res.error)
  }

  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      <h1 className="text-center text-4xl font-bold">Guess WH</h1>

      {notice && (
        <div className="flex justify-between rounded-lg bg-amber-900/50 px-4 py-2 text-amber-200">
          <span>{notice}</span>
          <button onClick={dismissNotice}>✕</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-800 p-1">
        {(['create', 'join'] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setError(null) }}
            className={`rounded-md py-2 ${mode === m ? 'bg-blue-600' : 'hover:bg-slate-700'}`}
          >
            {m === 'create' ? 'Create room' : 'Join room'}
          </button>
        ))}
      </div>

      <ProfileForm
        submitLabel={mode === 'create' ? 'Create room' : 'Join room'}
        busy={busy}
        error={error}
        onSubmit={submit}
      >
        {mode === 'join' && (
          <input
            className="w-full rounded-lg bg-slate-800 px-4 py-2 uppercase tracking-widest outline-none ring-1 ring-slate-700 focus:ring-blue-500"
            placeholder="Room code"
            maxLength={LIMITS.ROOM_CODE_LENGTH}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        )}
      </ProfileForm>
    </main>
  )
}