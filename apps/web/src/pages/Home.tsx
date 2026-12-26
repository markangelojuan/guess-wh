import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import { LIMITS } from "@guess-wh/shared";
import ProfileForm from "../components/profile/ProfileForm";
import CodeInput from "../components/ui/CodeInput";
import SegmentedTabs from "../components/ui/SegmentedTabs";
import { useGame } from "../store/game";

const MODES = [
  { value: "create", label: "Create room" },
  { value: "join", label: "Join room" },
] as const;

const ROUNDS = [
  { label: "Who?", tilt: -5 },
  { label: "What?", tilt: 3 },
  { label: "When?", tilt: -2 },
  { label: "Where?", tilt: 4 },
];

export default function Home() {
  const navigate = useNavigate();
  const { snapshot, notice, dismissNotice, create, join } = useGame();
  const [mode, setMode] = useState<"create" | "join">("create");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-rejoin succeeded: go straight back to the room
  useEffect(() => {
    if (snapshot) navigate(`/room/${snapshot.code}`, { replace: true });
  }, [snapshot, navigate]);

  async function submit(nickname: string, avatar: string) {
    setBusy(true);
    setError(null);
    const res =
      mode === "create"
        ? await create(nickname, avatar)
        : await join(code, nickname, avatar);
    setBusy(false);
    if (res.ok) navigate(`/room/${res.code}`);
    else setError(res.error);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <main className="mx-auto grid w-full max-w-md flex-1 content-center gap-6 px-4 py-8 lg:max-w-5xl lg:grid-cols-[1fr_28rem] lg:items-center lg:gap-16">
          <header className="text-center lg:text-left">
            <h1 className="font-logo text-6xl font-normal text-brand-500 [text-shadow:0_4px_0_var(--color-slate-600)] sm:text-7xl lg:text-8xl">
              Guess WH
            </h1>
            <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
              {ROUNDS.map((r, i) => (
                <motion.li
                  key={r.label}
                  initial={{ opacity: 0, y: -16, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: r.tilt }}
                  transition={{ type: "spring", delay: i * 0.1 }}
                  className="rounded-lg border-2 border-slate-600 bg-slate-800 px-3 py-1 font-display font-semibold"
                >
                  {r.label}
                </motion.li>
              ))}
            </ul>
            <p className="mt-5 hidden text-xl text-slate-400 lg:block">
              Grab your friends, share a room code and start guessing.
            </p>
          </header>

          <section className="space-y-5 rounded-3xl border-2 border-slate-700 bg-slate-800 p-4 shadow-[0_8px_0_var(--color-slate-600)] sm:p-6">
            {notice && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 rounded-xl border-2 border-amber-300/40 bg-amber-300/10 px-4 py-2 font-bold text-amber-300"
              >
                <span>{notice}</span>
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={dismissNotice}
                >
                  ✕
                </button>
              </div>
            )}

            <SegmentedTabs
              options={MODES}
              value={mode}
              onChange={(m) => {
                setMode(m);
                setError(null);
              }}
            />

            <ProfileForm
              submitLabel={mode === "create" ? "Create room" : "Join room"}
              busy={busy}
              error={error}
              onSubmit={submit}
              ready={
                mode === "create" || code.length === LIMITS.ROOM_CODE_LENGTH
              }
            >
              {mode === "join" && (
                <CodeInput
                  length={LIMITS.ROOM_CODE_LENGTH}
                  value={code}
                  onChange={setCode}
                />
              )}
            </ProfileForm>
          </section>
        </main>

        <footer className="py-3 text-center text-xs font-semibold tracking-wide text-slate-500">
          MRKJ Labs
        </footer>
      </div>
    </MotionConfig>
  );
}
