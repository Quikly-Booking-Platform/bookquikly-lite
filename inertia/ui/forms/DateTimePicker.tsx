import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

type Props = {
  label?: string
  value: string
  onChange: (value: string) => void
  timeIntervals?: number
}

function parseLocal(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
  if (!match) return null
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5])
  )
}

function formatLocal(date: Date) {
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function DateTimePicker({ label, value, onChange, timeIntervals = 15 }: Props) {
  return (
    <div className="block text-sm">
      {label ? <span className="mb-1 block font-medium text-gray-700">{label}</span> : null}
      <DatePicker
        selected={parseLocal(value)}
        onChange={(date: Date | null) => {
          if (date) onChange(formatLocal(date))
        }}
        showTimeSelect
        timeIntervals={timeIntervals}
        timeCaption="Time"
        dateFormat="d MMM yyyy, h:mm aa"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        wrapperClassName="quikly-datepicker-field"
        calendarClassName="quikly-datepicker"
        popperClassName="quikly-datepicker-popper"
        popperPlacement="bottom-start"
        popperProps={{ strategy: 'fixed' }}
        portalId="quikly-datepicker-portal"
        showPopperArrow={false}
      />
    </div>
  )
}
