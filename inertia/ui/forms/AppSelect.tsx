import Select from 'react-select'

type Option = { value: string; label: string }

type Props = {
  name?: string
  ariaLabel: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  options: Option[]
  isSearchable?: boolean
  className?: string
}

export default function AppSelect({
  name,
  ariaLabel,
  placeholder = 'Select',
  value,
  onChange,
  options,
  isSearchable = true,
  className = 'gcal-modal-select',
}: Props) {
  const selected =
    options.find((option) => option.value === value) ||
    options.find((option) => option.value.toLowerCase() === value.toLowerCase()) ||
    null

  return (
    <Select
      inputId={name}
      aria-label={ariaLabel}
      className={className}
      classNamePrefix="gcal-select"
      isSearchable={isSearchable}
      placeholder={placeholder}
      options={options}
      value={selected}
      onChange={(option) => {
        if (option) onChange(option.value)
      }}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
      menuPosition="fixed"
      menuShouldScrollIntoView={false}
      styles={{
        container: (base) => ({ ...base, width: '100%' }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menu: (base) => ({ ...base, zIndex: 9999 }),
      }}
    />
  )
}
