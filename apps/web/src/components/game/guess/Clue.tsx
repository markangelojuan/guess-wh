export default function Clue({ text }: { text: string }) {
  return (
    <p className="rounded-2xl bg-slate-900 px-4 py-3 font-display text-xl font-semibold break-words">
      “{text}”
    </p>
  )
}