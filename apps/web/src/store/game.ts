import { create } from 'zustand'
import { C2S, S2C, type RoomSettings, type RoomSnapshot } from '@guess-wh/shared'
import { socket } from '../socket'
import { clearSession, loadSession, saveSession, type Session } from './session'

type Ack<T = object> = ({ ok: true } & T) | { ok: false; error: string }
type EnterAck = Ack<{ code: string; playerId: string; token: string }>

function emitAck<T = object>(event: string, payload?: unknown): Promise<Ack<T>> {
  return new Promise((resolve) => {
    socket.timeout(5000).emit(event, payload, (err: Error | null, res: Ack<T>) => {
      resolve(err ? { ok: false, error: 'Server did not respond' } : res)
    })
  })
}

interface GameState {
  snapshot: RoomSnapshot | null
  session: Session | null
  connected: boolean
  notice: string | null

  create: (nickname: string, avatar: string) => Promise<EnterAck>
  join: (code: string, nickname: string, avatar: string) => Promise<EnterAck>
  updateSettings: (settings: RoomSettings) => Promise<Ack>
  kick: (playerId: string) => Promise<Ack>
  close: () => Promise<Ack>
  leave: () => void
  dismissNotice: () => void
}

export const useGame = create<GameState>((set) => {
  async function enter(event: string, payload: unknown): Promise<EnterAck> {
    const res = await emitAck<{ code: string; playerId: string; token: string }>(event, payload)
    if (res.ok) {
      const session = { code: res.code, playerId: res.playerId, token: res.token }
      saveSession(session)
      set({ session, notice: null })
    }
    return res
  }

  return {
    snapshot: null,
    session: loadSession(),
    connected: socket.connected,
    notice: null,

    create: (nickname, avatar) => enter(C2S.ROOM_CREATE, { nickname, avatar }),
    join: (code, nickname, avatar) =>
      enter(C2S.ROOM_JOIN, { code: code.trim().toUpperCase(), nickname, avatar }),

    updateSettings: (settings) => emitAck(C2S.SETTINGS_UPDATE, settings),
    kick: (playerId) => emitAck(C2S.ROOM_KICK, { playerId }),
    close: () => emitAck(C2S.ROOM_CLOSE),

    leave: () => {
      clearSession()
      set({ session: null, snapshot: null })
      // Dropping the socket makes the server start the seat's grace timer.
      // Replace with a dedicated room:leave event later.
      socket.disconnect()
      socket.connect()
    },

    dismissNotice: () => set({ notice: null }),
  }
})

function resetWithNotice(notice: string) {
  clearSession()
  useGame.setState({ session: null, snapshot: null, notice })
}

socket.on(S2C.ROOM_STATE, (snapshot: RoomSnapshot) => {
  useGame.setState({ snapshot })
})

socket.on(S2C.ROOM_KICKED, () => resetWithNotice('You were kicked from the room'))
socket.on(S2C.ROOM_CLOSED, () => resetWithNotice('The host closed the room'))

socket.on('disconnect', () => useGame.setState({ connected: false }))

// Runs on first connect and on every automatic reconnect
socket.on('connect', async () => {
  useGame.setState({ connected: true })
  const { session } = useGame.getState()
  if (!session) return

  const res = await emitAck(C2S.ROOM_REJOIN, { code: session.code, token: session.token })
  if (!res.ok) resetWithNotice('Your previous game is no longer available')
})