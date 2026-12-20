interface Props {
  lengths: number[] // letters per word
  revealed: Record<number, string> // position (spaces excluded) -> letter
}

export default function Blanks({ lengths, revealed }: Props) {
  // Starting letter position of each word: [0, len0, len0+len1, ...]
  const starts = lengths.map((_, w) =>
    lengths.slice(0, w).reduce((sum, n) => sum + n, 0),
  )

  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
      {lengths.map((len, w) => (
        <div key={w} className="flex gap-1">
          {Array.from({ length: len }, (_, i) => (
            <span
              key={i}
              className="flex h-10 w-8 items-end justify-center border-b-4 border-slate-400 text-2xl font-bold"
            >
              {revealed[starts[w] + i] ?? ''}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}