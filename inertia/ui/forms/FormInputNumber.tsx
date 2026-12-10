import type { InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
  label: string
  error?: string
  allowDecimal?: boolean
  value: string
  onChange: (value: string) => void
}

export default function FormInputNumber({
  label,
  error,
  allowDecimal = false,
  value,
  onChange,
  id,
  ...props
}: Props) {
  const inputId = id || props.name
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-gray-700">{label}</span>
      <input
        id={inputId}
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        value={value}
        onChange={(event) => {
          const next = event.target.value
          const pattern = allowDecimal ? /^-?\d*\.?\d*$/ : /^-?\d*$/
          if (next === '' || pattern.test(next)) onChange(next)
        }}
        {...props}
      />
      {error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}
    </label>
  )
}
