import { DateTime } from 'luxon'

export function partnerZone(timeZone?: string) {
  return timeZone || DateTime.local().zoneName || 'UTC'
}

function fromInstant(value: string | Date, timeZone?: string) {
  const zone = partnerZone(timeZone)
  if (value instanceof Date) return DateTime.fromJSDate(value).setZone(zone)
  const parsed = DateTime.fromISO(value, { setZone: true })
  if (parsed.isValid) return parsed.setZone(zone)
  return DateTime.fromJSDate(new Date(value)).setZone(zone)
}

export function toPartnerInput(value: string | Date, timeZone?: string) {
  const date = fromInstant(value, timeZone)
  if (!date.isValid) return typeof value === 'string' ? value.slice(0, 16) : ''
  return date.toFormat("yyyy-MM-dd'T'HH:mm")
}

export function partnerInputToIso(value: string, timeZone?: string) {
  const date = DateTime.fromFormat(value.slice(0, 16), "yyyy-MM-dd'T'HH:mm", {
    zone: partnerZone(timeZone),
  })
  return date.isValid
    ? date.toUTC().toISO() || new Date(value).toISOString()
    : new Date(value).toISOString()
}

export function partnerWallToIso(value: Date, timeZone?: string) {
  const pad = (part: number) => String(part).padStart(2, '0')
  return partnerInputToIso(
    `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`,
    timeZone
  )
}

export function partnerWallDate(value: string | Date, timeZone?: string) {
  const date = fromInstant(value, timeZone)
  if (!date.isValid) return value instanceof Date ? value : new Date(value)
  return new Date(date.year, date.month - 1, date.day, date.hour, date.minute)
}

export function formatPartnerTime(value: Date, timeZone?: string) {
  const date = DateTime.fromJSDate(value).setZone(partnerZone(timeZone))
  const hour = date.hour % 12 || 12
  const suffix = date.hour >= 12 ? 'PM' : 'AM'
  return `${hour}:${String(date.minute).padStart(2, '0')} ${suffix}`
}

export function formatWallTime(value: Date) {
  const hour = value.getHours() % 12 || 12
  const suffix = value.getHours() >= 12 ? 'PM' : 'AM'
  return `${hour}:${String(value.getMinutes()).padStart(2, '0')} ${suffix}`
}

export function formatSlotTime(minutes: number) {
  const hour24 = Math.floor(minutes / 60)
  const minute = minutes % 60
  const hour = hour24 % 12 || 12
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  return `${hour}:${String(minute).padStart(2, '0')} ${suffix}`
}

export function partnerToday(timeZone?: string) {
  const date = DateTime.now().setZone(partnerZone(timeZone))
  return new Date(date.year, date.month - 1, date.day)
}
