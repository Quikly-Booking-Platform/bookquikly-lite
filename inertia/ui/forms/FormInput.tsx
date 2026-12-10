import { useState, type InputHTMLAttributes } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

function EyeIcon({ off }: { off?: boolean }) {
  return <FontAwesomeIcon icon={off ? faEyeSlash : faEye} className="h-4 w-4" />
}

export default function FormInput({ label, error, id, type, className, ...props }: Props) {
  const [visible, setVisible] = useState(false)
  const inputId = id || props.name
  const isPassword = type === 'password'
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-gray-700">{label}</span>
      <span className="relative block">
        <input
          id={inputId}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          className={`w-full rounded-md border px-3 py-2 text-sm ${error ? 'border-red-500' : 'border-gray-300'} ${isPassword ? 'pr-10' : ''} ${className || ''}`}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
            aria-label={visible ? `Hide ${label}` : `Show ${label}`}
            onClick={() => setVisible((current) => !current)}
          >
            <EyeIcon off={visible} />
          </button>
        ) : null}
      </span>
      {error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}
    </label>
  )
}
