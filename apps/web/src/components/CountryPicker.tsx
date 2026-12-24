import { useMemo, useState } from 'react'
import { COUNTRIES, COUNTRY_BY_CODE, type Country } from '@guess-wh/shared'
import Flag from './Flag'

const norm = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}]/gu, '')

const SORTED = [...COUNTRIES]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((c) => ({ c, keys: [c.name, ...c.aliases].map(norm) }))

interface Props {
  value: string | null
  onChange: (code: string) => void
}

export default function CountryPicker({ value, onChange }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selected = value ? COUNTRY_BY_CODE.get(value) : undefined

  const results = useMemo(() => {
    const q = norm(query)
    if (!q) return SORTED.map((x) => x.c)
    const startsWith = (keys: string[]) => (keys.some((k) => k.startsWith(q)) ? 0 : 1)
    return SORTED.filter((x) => x.keys.some((k) => k.includes(q)))
      .sort((a, b) => startsWith(a.keys) - startsWith(b.keys))
      .map((x) => x.c)
  }, [query])

  function pick(c: Country) {
    onChange(c.code)
    setOpen(false)
    setQuery('')
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const c = results[active]
      if (c) pick(c)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <input
        role="combobox"
        aria-expanded={open}
        value={open ? query : (selected?.name ?? '')}
        placeholder="Search for a country…"
        onFocus={() => {
          setQuery('')
          setActive(0)
          setOpen(true)
        }}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
        className="w-full rounded-lg bg-slate-800 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-blue-500"
      />

      {open && (
        <ul
          role="listbox"
          className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg bg-slate-900 ring-1 ring-slate-700"
        >
          {results.length === 0 && <li className="px-4 py-2 text-slate-500">No match</li>}
          {results.map((c, i) => (
            <li
              key={c.code}
              role="option"
              aria-selected={i === active}
              ref={(el) => {
                if (i === active && el) el.scrollIntoView({ block: 'nearest' })
              }}
              onMouseDown={(e) => {
                e.preventDefault() // keep focus so onBlur doesn't close the list first
                pick(c)
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2 ${
                i === active ? 'bg-slate-700' : ''
              }`}
            >
              <Flag code={c.code} size="1.25rem" />
              <span>{c.name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}