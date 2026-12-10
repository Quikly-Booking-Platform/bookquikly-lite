import { useMemo, useState } from 'react'

type Option = { value: string; label: string }

type Props = {
  name: string
  label?: string
  placeholder?: string
  searchPlaceholder?: string
  value: string
  onChange: (value: string) => void
  options: Option[]
  clearable?: boolean
  error?: string
}

export default function FormSelectWithSearch({
  name,
  label,
  placeholder = 'Select',
  searchPlaceholder = 'Search...',
  value,
  onChange,
  options,
  clearable = false,
  error,
}: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const selected =
    options.find((option) => option.value === value) ||
    options.find((option) => option.value.toLowerCase() === value.toLowerCase())
  const filtered = useMemo(() => {
    const needle = query.toLowerCase().replaceAll('_', ' ')
    return options.filter((option) => {
      const haystack = `${option.label} ${option.value}`.toLowerCase().replaceAll('_', ' ')
      return haystack.includes(needle)
    })
  }, [options, query])

  return (
    <div className="text-sm">
      {label ? (
        <span className={`mb-1 block font-medium ${error ? 'text-red-600' : 'text-gray-700'}`}>
          {label}
        </span>
      ) : null}
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-label={label ? undefined : placeholder}
        aria-invalid={error ? true : undefined}
        className={`flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-left ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected?.label || placeholder}</span>
        <span className="text-gray-400">▾</span>
      </button>
      {open ? (
        <div className="mt-1 rounded-md border border-gray-200 bg-white p-2 shadow">
          <input
            className="mb-2 w-full rounded-md border border-gray-300 px-2 py-1"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoFocus
          />
          {clearable ? (
            <button
              type="button"
              className="mb-1 block w-full px-2 py-1 text-left text-gray-500"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              Clear
            </button>
          ) : null}
          <div className="max-h-48 overflow-auto">
            {filtered.map((option) => (
              <button
                type="button"
                key={option.value}
                className={`block w-full px-2 py-1 text-left hover:bg-gray-50 ${option.value === selected?.value ? 'bg-teal-50' : ''}`}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                  setQuery('')
                }}
              >
                {option.label}
              </button>
            ))}
            {filtered.length === 0 ? <p className="px-2 py-1 text-gray-500">No matches</p> : null}
          </div>
        </div>
      ) : null}
      {error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}
    </div>
  )
}
