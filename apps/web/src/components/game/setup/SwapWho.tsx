import { useState } from "react";
import { motion } from "motion/react";
import { useGame } from "../../../store/game";

export default function SwapWho() {
  const { turnPrivate, swapWho } = useGame();
  const [error, setError] = useState<string | null>(null);
  if (!turnPrivate?.canSwapWho) return null;

  const swap = async () => {
    const res = await swapWho();
    if (!res.ok) setError(res.error);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-3 rounded-3xl border-2 border-dashed border-amber-300 bg-amber-300/10 p-4 text-center"
    >
      <p className="font-display text-lg font-semibold">
        🃏 You have a WHO card
      </p>
      <p className="text-sm text-slate-400">
        Play it now instead of this puzzle? You can only do this on your first
        turn.
      </p>
      <button
        type="button"
        onClick={swap}
        className="rounded-full bg-amber-600 px-5 py-3.5 font-display font-semibold text-white transition-transform active:scale-95"
      >
        Swap to WHO
      </button>
      {error && (
        <p role="alert" className="text-sm font-bold text-red-400">
          {error}
        </p>
      )}
    </motion.div>
  );
}
