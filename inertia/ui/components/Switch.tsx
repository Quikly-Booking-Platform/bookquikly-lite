type Props = {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export default function Switch({ id, checked, onChange }: Props) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full ${checked ? 'bg-teal-700' : 'bg-gray-300'}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${checked ? 'left-5' : 'left-0.5'}`}
      />
    </button>
  )
}
