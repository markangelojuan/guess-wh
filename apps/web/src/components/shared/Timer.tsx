import { motion } from "motion/react";
import { useCountdown } from "../../hooks/useCountdown";
import { useEffect } from "react";
import { play } from "../../sound";

interface Props {
  endsAt?: number;
  totalSeconds?: number; // when given, a progress bar is shown
}

export default function Timer({ endsAt, totalSeconds }: Props) {
  const left = useCountdown(endsAt);
  const pct = totalSeconds ? Math.min(100, (left / totalSeconds) * 100) : 0;
  const hurry = left > 0 && left <= 10;

  const ticking = !!totalSeconds && left > 0 && left <= 5;

  useEffect(() => {
    if (!ticking) return undefined;
    return play("tick"); // stops by itself if the phase ends early
  }, [ticking]);

  return (
    <div className="flex items-center justify-center gap-3">
      <motion.span
        role="timer"
        animate={hurry ? { scale: [1, 1.15, 1] } : { scale: 1 }}
        transition={hurry ? { duration: 1, repeat: Infinity } : undefined}
        className={`flex size-14 shrink-0 items-center justify-center rounded-full border-4 bg-slate-800 font-display text-xl font-bold tabular-nums ${
          hurry ? "border-red-400 text-red-400" : "border-brand-500"
        }`}
      >
        {left}
      </motion.span>
      {totalSeconds && (
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-700">
          <div
            className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${pct < 25 ? "bg-red-400" : "bg-brand-500"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
