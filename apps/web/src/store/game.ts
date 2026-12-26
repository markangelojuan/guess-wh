import { create } from "zustand";
import {
  C2S,
  S2C,
  type FeedEntry,
  type RoomSettings,
  type RoomSnapshot,
  type Setup,
  type TurnPrivate,
} from "@guess-wh/shared";
import { socket } from "../socket";
import {
  clearSession,
  loadSession,
  saveSession,
  type Session,
} from "./session";

type Ack<T = object> = ({ ok: true } & T) | { ok: false; error: string };
type EnterAck = Ack<{ code: string; playerId: string; token: string }>;

function emitAck<T = object>(
  event: string,
  payload?: unknown,
): Promise<Ack<T>> {
  return new Promise((resolve) => {
    socket
      .timeout(5000)
      .emit(event, payload, (err: Error | null, res: Ack<T>) => {
        resolve(
          err
            ? {
                ok: false,
                error: "Server did not respond. Please try again in 30 seconds.",
              }
            : res,
        );
      });
  });
}

interface GameState {
  snapshot: RoomSnapshot | null;
  session: Session | null;
  connected: boolean;
  notice: string | null;
  clockOffset: number; // serverTime - clientTime, in ms
  feed: FeedEntry[];
  turnPrivate: TurnPrivate | null; // setter-only data for the current turn
  closeHint: boolean; // "so close!" flash

  create: (nickname: string, avatar: string) => Promise<EnterAck>;
  join: (code: string, nickname: string, avatar: string) => Promise<EnterAck>;
  updateSettings: (settings: RoomSettings) => Promise<Ack>;
  kick: (playerId: string) => Promise<Ack>;
  close: () => Promise<Ack>;
  start: () => Promise<Ack>;
  skipCard: () => Promise<Ack>;
  readyCard: () => Promise<Ack>;
  swapWho: () => Promise<Ack>;
  submitSetup: (setup: Setup) => Promise<Ack>;
  submitGuess: (guess: string | { date: string }) => Promise<Ack>;
  leave: () => void;
  dismissNotice: () => void;

  playAgain: () => Promise<Ack>;
  endedCode: string | null; // room we were just removed from
}

export const useGame = create<GameState>((set) => {
  async function enter(event: string, payload: unknown): Promise<EnterAck> {
    const res = await emitAck<{
      code: string;
      playerId: string;
      token: string;
    }>(event, payload);
    if (res.ok) {
      const session = {
        code: res.code,
        playerId: res.playerId,
        token: res.token,
      };
      saveSession(session);
      set({ session, notice: null, endedCode: null });
    }
    return res;
  }

  return {
    snapshot: null,
    session: loadSession(),
    connected: socket.connected,
    notice: null,
    endedCode: null,
    clockOffset: 0,
    feed: [],
    turnPrivate: null,
    closeHint: false,

    create: (nickname, avatar) => enter(C2S.ROOM_CREATE, { nickname, avatar }),
    join: (code, nickname, avatar) =>
      enter(C2S.ROOM_JOIN, {
        code: code.trim().toUpperCase(),
        nickname,
        avatar,
      }),

    updateSettings: (settings) => emitAck(C2S.SETTINGS_UPDATE, settings),
    kick: (playerId) => emitAck(C2S.ROOM_KICK, { playerId }),
    close: () => emitAck(C2S.ROOM_CLOSE),
    playAgain: () => emitAck(C2S.ROOM_PLAY_AGAIN),
    start: () => emitAck(C2S.GAME_START),
    skipCard: () => emitAck(C2S.CARD_SKIP),
    readyCard: () => emitAck(C2S.CARD_READY),
    swapWho: () => emitAck(C2S.TURN_SWAP_WHO),
    submitSetup: (setup) => emitAck(C2S.TURN_SUBMIT_SETUP, setup),
    submitGuess: (guess) => emitAck(C2S.GUESS_SUBMIT, guess),

    leave: () => {
      clearSession();
      set({ session: null, snapshot: null, feed: [], turnPrivate: null });
      // Dropping the socket makes the server start the seat's grace timer.
      // Replace with a dedicated room:leave event later.
      socket.disconnect();
      socket.connect();
    },

    dismissNotice: () => set({ notice: null }),
  };
});

function resetWithNotice(notice: string) {
  const endedCode = useGame.getState().session?.code ?? null;
  clearSession();
  useGame.setState({
    session: null,
    snapshot: null,
    feed: [],
    turnPrivate: null,
    notice,
    endedCode,
  });
}

socket.on(S2C.ROOM_STATE, (snapshot: RoomSnapshot) => {
  useGame.setState({
    snapshot,
    clockOffset: snapshot.serverNow - Date.now(),
    // A new turn starts at TURN_DEAL: wipe the previous turn's feed and private data
    ...(snapshot.phase === "TURN_DEAL" || snapshot.phase === "LOBBY"
      ? { feed: [], turnPrivate: null, closeHint: false }
      : {}),
  });
});

socket.on(S2C.TURN_DEALT, (data: TurnPrivate) => {
  useGame.setState({ turnPrivate: data });
});

socket.on(S2C.FEED_ENTRY, (entry: FeedEntry) => {
  useGame.setState((s) => ({ feed: [...s.feed, entry].slice(-200) }));
});

socket.on(S2C.GUESS_CLOSE, () => {
  useGame.setState({ closeHint: true });
  setTimeout(() => useGame.setState({ closeHint: false }), 2000);
});

socket.on(S2C.ROOM_KICKED, () =>
  resetWithNotice("You were kicked from the room"),
);
socket.on(S2C.ROOM_CLOSED, () => resetWithNotice("The room was closed"));

socket.on("disconnect", () => useGame.setState({ connected: false }));

// Runs on first connect and on every automatic reconnect
socket.on("connect", async () => {
  useGame.setState({ connected: true });
  const { session } = useGame.getState();
  if (!session) return;

  const res = await emitAck(C2S.ROOM_REJOIN, {
    code: session.code,
    token: session.token,
  });
  if (!res.ok) resetWithNotice("Your previous game is no longer available");
});
