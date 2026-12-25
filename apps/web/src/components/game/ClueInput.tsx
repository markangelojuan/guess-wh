import { LIMITS } from '@guess-wh/shared'

interface Props {
  value: string
  placeholder: string
  onChange: (value: string) => void
}

export default function ClueInput({ value, placeholder, onChange }: Props) {
  return (
    <label className="block rounded-2xl border-2 border-b-[5px] border-slate-700 bg-slate-800 text-left transition-colors focus-within:border-brand-500">
      <span className="flex justify-between px-4 pt-2 text-xs font-bold text-slate-400">
        Your clue
        <span className="text-slate-500">{value.length}/{LIMITS.CLUE_MAX}</span>
      </span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={LIMITS.CLUE_MAX}
        rows={3}
        placeholder={placeholder}
        className="block w-full resize-none bg-transparent px-4 pt-1 pb-3 text-lg font-bold outline-none placeholder:font-normal placeholder:text-slate-500"
      />
    </label>
  )
}