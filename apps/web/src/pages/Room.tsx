import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Lobby from '../components/Lobby'
import ProfileForm from '../components/ProfileForm'
import { useGame } from '../store/game'
import CardPrep from '../components/CardPrep'
import Podium from '../components/Podium'
import Game from '../components/Game'

export default function Room() {
  const { code = '' } = useParams()
  const { snapshot, session, connected, notice, join } = useGame()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const upper = code.toUpperCase()

  // 1. We're in this room
    // 1. We're in this room
  if (snapshot && snapshot.code === upper) {
    switch (snapshot.phase) {
      case 'LOBBY':
        return <Lobby snapshot={snapshot} />
      case 'CARD_PREP':
        return <CardPrep snapshot={snapshot} />
      case 'PODIUM':
        return <Podium snapshot={snapshot} />
      default:
        return <Game snapshot={snapshot} />
    }
  }

  // 2. We have a seat for this room and are waiting for the server
  if (session && session.code === upper) {
    return (
      <p className="p-6 text-center text-slate-400">
        {connected ? 'Loading room…' : 'Connecting…'}
      </p>
    )
  }

  // 3. Opened an invite link without a seat: ask for a nickname
  async function submit(nickname: string, avatar: string) {
    setBusy(true)
    setError(null)
    const res = await join(upper, nickname, avatar)
    setBusy(false)
    if (!res.ok) setError(res.error)
  }

  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      <h1 className="text-center text-2xl font-bold">Join room {upper}</h1>
      {notice && <p className="rounded-lg bg-amber-900/50 px-4 py-2 text-amber-200">{notice}</p>}
      <ProfileForm submitLabel="Join" busy={busy} error={error} onSubmit={submit} />
      <p className="text-center text-sm">
        <Link to="/" className="text-slate-400 hover:text-slate-200">Back to home</Link>
      </p>
    </main>
  )
}