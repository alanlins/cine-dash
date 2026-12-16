import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface SearchInputProps {
  value: string
  onChange: (query: string) => void
  placeholder?: string
  label: string
  clearLabel: string
  debounceMs?: number
}

export function SearchInput({ value, onChange, placeholder, label, clearLabel, debounceMs = 350 }: SearchInputProps) {
  const [input, setInput] = useState(value)
  const onChangeRef = useRef(onChange)
  const lastSent = useRef(value)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  // External changes (back/forward through the URL) replace what is typed.
  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value
      setInput(value)
    }
  }, [value])

  useEffect(() => {
    if (input === lastSent.current) return
    const timer = setTimeout(() => {
      lastSent.current = input
      onChangeRef.current(input)
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [input, debounceMs])

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
        size={20}
        aria-hidden
      />
      <input
        type="search"
        aria-label={label}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        autoFocus
        className="w-full rounded-lg border border-slate-600 bg-slate-700 py-3 pr-10 pl-10 text-white placeholder-slate-400 transition focus:border-primary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {input && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            setInput('')
            lastSent.current = ''
            onChangeRef.current('')
          }}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 transition hover:text-white"
        >
          <X size={20} aria-hidden />
        </button>
      )}
    </div>
  )
}
