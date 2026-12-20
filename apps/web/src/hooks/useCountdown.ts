import { useSyncExternalStore } from "react";
import { useGame } from "../store/game";

// One shared 250ms ticker for every countdown on the page
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let tick = 0;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(() => {
      tick++;
      listeners.forEach((l) => l());
    }, 250);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getSnapshot = () => tick;

// Seconds left until a server timestamp, corrected for client clock skew
export function useCountdown(endsAt?: number): number {
  const offset = useGame((s) => s.clockOffset);
  useSyncExternalStore(subscribe, getSnapshot); // re-render on every tick

  if (!endsAt) return 0;
  // eslint-disable-next-line react-hooks/purity -- clock read is intentional
  return Math.max(0, Math.ceil((endsAt - (Date.now() + offset)) / 1000));
}
