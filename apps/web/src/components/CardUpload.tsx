import { useState } from "react";
import { LIMITS, UPLOAD_PATH } from "@guess-wh/shared";
import { SERVER_URL } from "../socket";
import { useGame } from "../store/game";
import { shrinkPhoto } from "../compress";

export default function CardUpload() {
  const { snapshot, session, readyCard } = useGame();
  const [file, setFile] = useState<File | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const me = snapshot?.players.find((p) => p.id === session?.playerId);
  if (!session || !me) return null;

  const upload = async () => {
    if (!file || !answer.trim()) return;
    if (file.size > LIMITS.UPLOAD_MAX_BYTES) {
      return setError(
        `Photo is too large (max ${LIMITS.UPLOAD_MAX_BYTES / 1024 / 1024} MB)`,
      );
    }
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("code", session.code);
      form.append("playerId", session.playerId);
      form.append("token", session.token);
      form.append("answer", answer.trim());
      form.append("photo", await shrinkPhoto(file));
      const res = await fetch(`${SERVER_URL}${UPLOAD_PATH}`, {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) setError(data?.error ?? "Upload failed");
      else setFile(null);
    } catch {
      setError("Could not reach the server");
    } finally {
      setBusy(false);
    }
  };

  const ready = async () => {
    const res = await readyCard();
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="space-y-3 rounded-xl bg-slate-800 p-4">
      <h3 className="font-semibold">Prepare your WHO card (optional)</h3>
      <p className="text-sm text-slate-400">
        Upload a photo of a person or thing and name it. You can swap it into
        your first turn, or it's played automatically in the last round.
      </p>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block w-full text-sm"
      />
      <input
        value={answer}
        maxLength={LIMITS.ANSWER_MAX}
        onChange={(e) => setAnswer(e.target.value.replace(/[^\p{L} ]/gu, ""))}
        placeholder="Who or what is it?"
        className="w-full rounded-lg bg-slate-900 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
      />
      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        onClick={upload}
        disabled={busy || !file || !answer.trim()}
        className="w-full rounded-lg bg-blue-600 py-2 font-semibold hover:bg-blue-500 disabled:opacity-50"
      >
        {busy ? "Uploading…" : me.hasCard ? "Replace card" : "Upload card"}
      </button>

      {me.hasCard && (
        <p className="text-sm font-semibold text-green-400">✓ Card saved</p>
      )}
      {me.hasCard && !me.cardDone && (
        <button
          onClick={ready}
          className="w-full rounded-lg bg-green-600 py-2 font-semibold hover:bg-green-500"
        >
          I'm ready
        </button>
      )}
      {me.cardDone && (
        <p className="text-sm text-slate-400">Waiting for the others…</p>
      )}
    </div>
  );
}
