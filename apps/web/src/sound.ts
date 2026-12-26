const NAMES = ["turn", "correct", "close", "tick", "reveal", "win"] as const;
export type Sound = (typeof NAMES)[number];

let ctx: AudioContext | null = null;
const buffers = new Map<Sound, AudioBuffer>();
let muted = false;
try {
  muted = localStorage.getItem("muted") === "1";
} catch {
  /* storage blocked */
}

// browsers only allow sound after the player has tapped something
window.addEventListener(
  "pointerdown",
  () => {
    ctx = new AudioContext();
    for (const name of NAMES) {
      fetch(`/sounds/${name}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((data) => ctx!.decodeAudioData(data))
        .then((buffer) => buffers.set(name, buffer))
        .catch(() => {});
    }
  },
  { once: true },
);

const playing = new Map<Sound, AudioBufferSourceNode>();

export function play(name: Sound): () => void {
  const buffer = buffers.get(name);
  if (muted || !ctx || !buffer) return () => {};
  void ctx.resume();

  // reveal and win take over; other sounds only replace themselves
  if (name === "reveal" || name === "win") playing.forEach((s) => s.stop());
  else playing.get(name)?.stop();

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = 0.3;
  source.buffer = buffer;
  source.connect(gain).connect(ctx.destination);
  source.start();
  playing.set(name, source);
  return () => source.stop();
}

export const isMuted = () => muted;
export function setMuted(next: boolean) {
  muted = next;
  if (next) playing.forEach((s) => s.stop());
  try {
    localStorage.setItem("muted", next ? "1" : "0");
  } catch {
    /* storage blocked */
  }
}
