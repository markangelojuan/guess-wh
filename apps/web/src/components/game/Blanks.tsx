import { motion } from "motion/react";

interface Props {
  lengths: number[]; // letters per word
  revealed: Record<number, string>; // position (spaces excluded) -> letter
  stagger?: number;
}

export default function Blanks({ lengths, revealed, stagger = 0 }: Props) {
  // Starting letter position of each word: [0, len0, len0+len1, ...]
  const starts = lengths.map((_, w) =>
    lengths.slice(0, w).reduce((sum, n) => sum + n, 0),
  );

  return (
    <div className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-x-5 gap-y-2 rounded-lg border-2 border-b-[5px] border-slate-600 bg-slate-900 px-4 py-2">
      {lengths.map((len, w) => (
        <div key={w} className="flex max-w-full justify-center gap-1">
          {Array.from({ length: len }, (_, i) => {
            const letter = revealed[starts[w] + i];
            return (
              <span
                key={i}
                className="flex h-9 w-6 min-w-0 items-center justify-center font-display text-2xl font-bold uppercase"
              >
                {letter ? (
                  <motion.span
                    initial={{ rotateX: 90, scale: 1.6 }}
                    animate={{ rotateX: 0, scale: 1 }}
                    transition={{ delay: (starts[w] + i) * stagger }}
                  >
                    {letter}
                  </motion.span>
                ) : (
                  "_"
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}