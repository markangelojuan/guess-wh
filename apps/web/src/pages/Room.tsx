import { useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import Lobby from "../components/lobby/Lobby";
import ProfileForm from "../components/profile/ProfileForm";
import { useGame } from "../store/game";
import CardPrep from "../components/card-prep/CardPrep";
import Podium from "../components/podium/Podium";
import Game from "../components/game/Game";

export default function Room() {
  const { code = "" } = useParams();
  const { snapshot, session, connected, notice, join, endedCode } = useGame();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upper = code.toUpperCase();

  // 1. We're in this room
  if (snapshot && snapshot.code === upper) {
    switch (snapshot.phase) {
      case "LOBBY":
        return <Lobby snapshot={snapshot} />;
      case "CARD_PREP":
        return <CardPrep snapshot={snapshot} />;
      case "PODIUM":
        return <Podium snapshot={snapshot} />;
      default:
        return <Game snapshot={snapshot} />;
    }
  }

  if (endedCode === upper) return <Navigate to="/" replace />;

  // 2. We have a seat for this room and are waiting for the server
  if (session && session.code === upper) {
    return (
      <MotionConfig reducedMotion="user">
        <main
          role="status"
          className="grid min-h-dvh content-center justify-items-center gap-4 p-6"
        >
          <div aria-hidden className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="size-4 rounded-full bg-brand-500"
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 0.7,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
          <p className="font-display text-xl font-semibold text-slate-400">
            {connected ? "Loading room…" : "Connecting…"}
          </p>
        </main>
      </MotionConfig>
    );
  }

  // 3. Opened an invite link without a seat: ask for a nickname
  async function submit(nickname: string, avatar: string) {
    setBusy(true);
    setError(null);
    const res = await join(upper, nickname, avatar);
    setBusy(false);
    if (!res.ok) setError(res.error);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-6 px-4 py-8">
        <header className="space-y-3 text-center">
          <h1 className="text-xl font-semibold text-slate-400">
            You're invited to room
          </h1>
          <p aria-label={upper} className="flex justify-center gap-2">
            {[...upper].map((char, i) => (
              <motion.span
                key={i}
                aria-hidden
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", delay: i * 0.07 }}
                className="flex h-14 w-12 items-center justify-center rounded-xl border-2 border-b-[5px] border-slate-700 bg-slate-800 font-display text-2xl font-bold"
              >
                {char}
              </motion.span>
            ))}
          </p>
        </header>

        <section className="space-y-5 rounded-3xl border-2 border-slate-700 bg-slate-800 p-4 shadow-[0_8px_0_var(--color-slate-600)] sm:p-6">
          {notice && (
            <p
              role="status"
              className="rounded-xl border-2 border-amber-300/40 bg-amber-300/10 px-4 py-2 font-bold text-amber-300"
            >
              {notice}
            </p>
          )}
          <ProfileForm
            submitLabel="Join"
            busy={busy}
            error={error}
            onSubmit={submit}
          />
        </section>

        <p className="text-center text-sm">
          <Link
            to="/"
            className="font-bold text-slate-400 underline underline-offset-4 hover:text-slate-200"
          >
            Back to home
          </Link>
        </p>
      </main>
    </MotionConfig>
  );
}
