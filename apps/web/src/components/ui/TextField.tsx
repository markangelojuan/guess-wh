import { useId, type InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; value: string }

/** "Name tag" field: floating label, thick bottom edge, character counter. */
export default function TextField({ label, value, maxLength, ...rest }: Props) {
  const id = useId()
  return (
    <div className="relative rounded-2xl border-2 border-b-[5px] border-slate-700 bg-slate-800 transition-colors focus-within:border-brand-500">
      <input
        {...rest}
        id={id}
        value={value}
        maxLength={maxLength}
        placeholder=" "
        className="peer w-full bg-transparent px-4 pt-6 pb-1.5 text-lg font-bold outline-none"
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-1.5 left-4 text-xs font-bold text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-1.5 peer-focus:text-xs"
      >
        {label}
      </label>
      {maxLength && (
        <span className="pointer-events-none absolute top-1.5 right-3 text-xs text-slate-500">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
  )
}