import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useQuery } from '@tanstack/react-query'
import { Calendar, dayjsLocalizer, type View } from 'react-big-calendar'
import Select from 'react-select'
import dayjs from 'dayjs'
import DatePicker from 'react-datepicker'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faAlignLeft,
  faBan,
  faBars,
  faChevronLeft,
  faChevronRight,
  faCalendar,
  faClock,
  faEnvelope,
  faFile,
  faScissors,
  faUser,
  faUserTie,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import StaffLayout from '~/layouts/StaffLayout'
import AppSelect from '~/ui/forms/AppSelect'
import CustomerPicker from '~/ui/forms/CustomerPicker'
import ServicePicker from '~/ui/forms/ServicePicker'
import { FormCancelButton, FormSubmitButton } from '~/ui/components/ThemedFormActionButtons'
import ConfirmDialog from '~/ui/components/ConfirmDialog'
import Switch from '~/ui/components/Switch'
import ThemeToggle from '~/ui/components/ThemeToggle'
import FormTextarea from '~/ui/forms/FormTextarea'
import { toast, toastError } from '~/ui/components/Toast'
import { api } from '~/lib/api'
import { getJobTitleDisplayName } from '~/lib/job_titles'
import {
  formatSlotTime,
  formatWallTime,
  partnerInputToIso,
  partnerToday,
  partnerWallDate,
  partnerWallToIso,
  toPartnerInput,
} from '~/lib/partner_time'
import { readCollapsed, saveCollapsed } from '~/lib/collapse'
import { useBusiness } from './settings/_hooks'
import { useAppointments, useCancelAppointment, useSaveAppointment } from './calendar/_hooks'
import type { z } from 'zod'
import type { AppointmentSchema } from './calendar/_types'

type Appointment = z.infer<typeof AppointmentSchema>

type CalendarEvent = {
  id: string
  title: string
  customer: string
  service: string
  start: Date
  end: Date
  resourceId: string
  resource: Appointment
  hasEmail: boolean
  kind: string
}

type StaffResource = {
  id: string
  title: string
  role: string
  color: string
}

const SLOT_HEIGHT = 32

type CalendarView = View | '3day'

const localizer = dayjsLocalizer(dayjs)
const viewOptions: { value: CalendarView; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: '3day', label: '3 days' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'agenda', label: 'Agenda' },
]
const weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const blockTypeOptions = [
  { value: 'blocked', label: 'Blocked' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'travel', label: 'Travel' },
  { value: 'out_of_office', label: 'Out Of Office (OOO)' },
  { value: 'admin_tasks', label: 'Admin Tasks' },
  { value: 'others', label: 'Others' },
]

function addMinutesLocal(value: string, minutes: number) {
  const date = new Date(value)
  date.setMinutes(date.getMinutes() + minutes)
  return toLocalInput(date)
}

function endLocal(appointment: Appointment, timeZone?: string) {
  if (appointment.endsAt) return toPartnerInput(appointment.endsAt, timeZone)
  const start = new Date(appointment.startsAt)
  return toPartnerInput(
    new Date(start.getTime() + Math.max(appointment.durationMinutes || 30, 1) * 60_000),
    timeZone
  )
}

function modalTitle(editing: { id?: string; kind?: string }) {
  const kind = editing.kind || 'booking'
  const action = editing.id ? 'Edit' : 'Add'
  if (kind === 'task') return `${action} Task`
  if (kind === 'block') return `${action} Block`
  return `${action} Appointment`
}

function timezoneLabel(zone?: string) {
  if (!zone) return ''
  try {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone: zone,
      timeZoneName: 'short',
    }).formatToParts(new Date())
    return parts.find((part) => part.type === 'timeZoneName')?.value || zone
  } catch {
    return zone
  }
}

function hasSchedule(schedule?: { isClosed?: boolean | number; ranges?: unknown[] }[]) {
  return Boolean(
    schedule?.some((day) => !day.isClosed && Array.isArray(day.ranges) && day.ranges.length > 0)
  )
}

function minutesOf(value: string) {
  const [hour, minute] = value.split(':').map(Number)
  return (hour || 0) * 60 + (minute || 0)
}

function splitStartsAt(value: string) {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/)
  return { date: match?.[1] || '', time: match?.[2] || '09:00' }
}

function parseDateValue(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function formatDateValue(date: Date) {
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function appointmentTimeOptions(interval: number, current?: string) {
  const step = Math.max(5, interval || 15)
  const options: { value: string; label: string }[] = []
  for (let minutes = 0; minutes < 24 * 60; minutes += step) {
    const value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    options.push({ value, label: dayjs(`2026-01-01T${value}`).format('hh:mm A') })
  }
  if (current && !options.some((option) => option.value === current)) {
    options.unshift({
      value: current,
      label: dayjs(`2026-01-01T${current}`).format('hh:mm A'),
    })
  }
  return options
}

function toLocalInput(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value.slice(0, 16) : ''
  }
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function sameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function startOfMonth(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), 1)
}

function monthCells(month: Date, weekStartsOn = 1) {
  const first = startOfMonth(month)
  const start = new Date(first)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  start.setDate(1 - offset)
  return Array.from({ length: 42 }, (_, index) => {
    const cell = new Date(start)
    cell.setDate(start.getDate() + index)
    return cell
  })
}

function shiftDate(current: Date, view: CalendarView, direction: -1 | 1) {
  const next = new Date(current)
  if (view === 'day') next.setDate(next.getDate() + direction)
  else if (view === '3day') next.setDate(next.getDate() + direction * 3)
  else if (view === 'month') next.setMonth(next.getMonth() + direction)
  else next.setDate(next.getDate() + direction * 7)
  return next
}

function rangeLabel(date: Date, view: CalendarView, weekStartsOn = 1) {
  if (view === 'day') return dayjs(date).format('MMMM D, YYYY')
  if (view === '3day') {
    const end = new Date(date)
    end.setDate(date.getDate() + 2)
    return `${dayjs(date).format('MMM D')} – ${dayjs(end).format('MMM D, YYYY')}`
  }
  if (view === 'week') {
    const start = startOfWeek(date, weekStartsOn)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    if (start.getMonth() === end.getMonth()) return dayjs(start).format('MMMM YYYY')
    if (start.getFullYear() === end.getFullYear())
      return `${dayjs(start).format('MMM')} – ${dayjs(end).format('MMM YYYY')}`
    return `${dayjs(start).format('MMM YYYY')} – ${dayjs(end).format('MMM YYYY')}`
  }
  return dayjs(date).format('MMMM YYYY')
}

function DayHeader({ date }: { date: Date }) {
  const today = sameDay(date, new Date())
  return (
    <div className="gcal-day-header">
      <span>{dayjs(date).format('ddd').toUpperCase()}</span>
      <span className={today ? 'is-today' : undefined}>{date.getDate()}</span>
    </div>
  )
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

function startOfWeek(value: Date, weekStartsOn = 1) {
  const start = new Date(value)
  const day = start.getDay()
  const diff = (day - weekStartsOn + 7) % 7
  start.setDate(start.getDate() - diff)
  start.setHours(0, 0, 0, 0)
  return start
}

type HourRange = { opensAt: string; closesAt: string }

type DragPreview = {
  id: string
  staffId: string
  start: Date
  duration: number
}

function snapMinutes(value: number, slotMinutes: number) {
  return Math.round(value / slotMinutes) * slotMinutes
}

function minutesOfDate(value: Date) {
  return value.getHours() * 60 + value.getMinutes()
}

function dateAtMinutes(day: Date, minutes: number) {
  const next = new Date(day)
  next.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return next
}

function StaffSchedule({
  days,
  staff,
  events,
  scrollToTime,
  slotMinutes,
  startMinutes,
  endMinutes,
  showTimezone,
  timezone,
  isOpen,
  isBusinessClosed,
  onAdd,
  onOpen,
  onMove,
}: {
  days: Date[]
  staff: StaffResource[]
  events: CalendarEvent[]
  scrollToTime: Date
  slotMinutes: number
  startMinutes: number
  endMinutes: number
  showTimezone: boolean
  timezone: string
  isOpen: (staffId: string, day: Date, minutes: number) => boolean
  isBusinessClosed: (day: Date, minutes: number) => boolean
  onAdd: (startsAt: Date, staffId: string) => void
  onOpen: (appointment: Appointment) => void
  onMove: (
    appointment: Appointment,
    startsAt: Date,
    staffId: string,
    durationMinutes: number
  ) => Promise<void>
}) {
  const [preview, setPreview] = useState<DragPreview | null>(null)
  const [moreLeft, setMoreLeft] = useState(false)
  const [moreRight, setMoreRight] = useState(false)
  const skipClick = useRef(false)
  const bodyRef = useEffectBody(
    scrollToTime,
    days[0]?.toDateString() || '',
    startMinutes,
    slotMinutes
  )

  function updateDayOverflow() {
    const body = bodyRef.current
    if (!body) return
    setMoreLeft(body.scrollLeft > 2)
    setMoreRight(body.scrollLeft + body.clientWidth < body.scrollWidth - 2)
  }

  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    updateDayOverflow()
    body.addEventListener('scroll', updateDayOverflow)
    const observer = new ResizeObserver(updateDayOverflow)
    observer.observe(body)
    return () => {
      body.removeEventListener('scroll', updateDayOverflow)
      observer.disconnect()
    }
  }, [bodyRef, days.length, staff.length, days[0]?.toDateString()])

  function scrollDays(direction: number) {
    const body = bodyRef.current
    if (!body) return
    const day = body.querySelector('.staff-cal-day-cols') as HTMLElement | null
    body.scrollBy({ left: direction * (day?.offsetWidth || 168), behavior: 'smooth' })
  }
  const slots = Array.from(
    { length: Math.max(1, Math.ceil((endMinutes - startMinutes) / slotMinutes)) },
    (_, index) => startMinutes + index * slotMinutes
  )
  const zone = timezoneLabel(timezone)
  const timeLabel = (value: Date) =>
    `${formatWallTime(value)}${showTimezone && zone ? ` ${zone}` : ''}`
  const today = partnerToday(timezone)

  return (
    <div className="staff-cal-wrap">
      {moreLeft ? (
        <div className="staff-cal-chevron-col is-left">
          <button
            type="button"
            className="staff-cal-chevron"
            aria-label="Previous days"
            onClick={() => scrollDays(-1)}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
        </div>
      ) : null}
      {moreRight ? (
        <div className="staff-cal-chevron-col is-right">
          <button
            type="button"
            className="staff-cal-chevron"
            aria-label="Next days"
            onClick={() => scrollDays(1)}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      ) : null}
      <div className="staff-cal" ref={bodyRef}>
        <div className="staff-cal-head">
          <div className="staff-cal-gutter" />
          {days.map((day) => (
            <div
              className="staff-cal-day"
              key={day.toISOString()}
              style={{ flex: staff.length || 1 }}
            >
              <div className={`staff-cal-day-label${sameDay(day, today) ? ' is-today' : ''}`}>
                {dayjs(day).format('ddd, D MMM')}
              </div>
              <div className="staff-cal-staff-row">
                {staff.map((member) => (
                  <div
                    className="staff-cal-staff"
                    key={member.id}
                    style={{ background: member.color }}
                  >
                    <span className="staff-cal-avatar">{initials(member.title)}</span>
                    <strong>{member.title}</strong>
                    <span>{member.role}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="staff-cal-body">
          <div className="staff-cal-times">
            {slots.map((minutes) => {
              const label = formatSlotTime(minutes)
              return (
                <div className="staff-cal-time" key={minutes}>
                  {label}
                </div>
              )
            })}
          </div>
          {days.map((day) => (
            <div
              className="staff-cal-day-cols"
              key={day.toISOString()}
              style={{ flex: staff.length || 1 }}
            >
              {staff.map((member) => {
                const columnEvents = events.filter((event) => {
                  if (preview?.id === event.id) {
                    return preview.staffId === member.id && sameDay(preview.start, day)
                  }
                  return event.resourceId === member.id && sameDay(event.start, day)
                })
                return (
                  <div
                    className="staff-cal-col"
                    key={member.id}
                    data-staff-id={member.id}
                    data-day={day.toISOString()}
                  >
                    {slots.map((minutes) => {
                      const startsAt = new Date(day)
                      startsAt.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
                      const slotEnd = new Date(startsAt.getTime() + slotMinutes * 60_000)
                      const covered = columnEvents.some((event) => {
                        const active = preview?.id === event.id ? preview : null
                        const start = active?.start || event.start
                        const span = active
                          ? active.duration
                          : (event.end.getTime() - event.start.getTime()) / 60_000
                        const end = new Date(start.getTime() + span * 60_000)
                        return start < slotEnd && end > startsAt
                      })
                      const open = isOpen(member.id, day, minutes)
                      const closedHours = isBusinessClosed(day, minutes)
                      const unavailable = !open && !closedHours
                      return (
                        <button
                          type="button"
                          key={minutes}
                          className={`staff-cal-slot${closedHours ? ' is-closed' : ''}${unavailable ? ' is-unavailable' : ''}`}
                          onClick={() => onAdd(startsAt, member.id)}
                        >
                          {covered ? '' : '+ Add'}
                        </button>
                      )
                    })}
                    {columnEvents.map((event) => {
                      const active = preview?.id === event.id ? preview : null
                      const startDate = active?.start || event.start
                      const start = minutesOfDate(startDate)
                      const duration = Math.max(
                        active
                          ? active.duration
                          : (event.end.getTime() - event.start.getTime()) / 60_000,
                        1
                      )
                      const top = ((start - startMinutes) / slotMinutes) * SLOT_HEIGHT
                      const height = (duration / slotMinutes) * SLOT_HEIGHT
                      const locked = event.resource.status === 'cancelled'
                      return (
                        <button
                          type="button"
                          key={event.id}
                          className={`staff-cal-event gcal-status-${event.resource.status}${height <= 72 ? ' is-short' : ''}${active ? ' is-dragging' : ''}`}
                          style={{
                            top,
                            height,
                            background:
                              staff.find(
                                (member) => member.id === (active?.staffId || event.resourceId)
                              )?.color || '#111827',
                          }}
                          onClick={() => {
                            if (skipClick.current) {
                              skipClick.current = false
                              return
                            }
                            onOpen(event.resource)
                          }}
                          onPointerDown={(pointerEvent) => {
                            if (locked || pointerEvent.button !== 0) return
                            const target = pointerEvent.target as HTMLElement
                            const mode = target.closest('.staff-cal-event-handle')
                              ? 'resize'
                              : 'move'
                            const originX = pointerEvent.clientX
                            const originY = pointerEvent.clientY
                            const originalStart = minutesOfDate(event.start)
                            const originalDuration = Math.max(
                              (event.end.getTime() - event.start.getTime()) / 60_000,
                              slotMinutes
                            )
                            let moved = false
                            let latest: DragPreview = {
                              id: event.id,
                              staffId: event.resourceId,
                              start: event.start,
                              duration: originalDuration,
                            }

                            const onPointerMove = (moveEvent: PointerEvent) => {
                              const distance = Math.hypot(
                                moveEvent.clientX - originX,
                                moveEvent.clientY - originY
                              )
                              if (!moved && distance < 4) return
                              moved = true
                              skipClick.current = true
                              if (mode === 'resize') {
                                const delta =
                                  ((moveEvent.clientY - originY) / SLOT_HEIGHT) * slotMinutes
                                const nextDuration = Math.max(
                                  slotMinutes,
                                  snapMinutes(originalDuration + delta, slotMinutes)
                                )
                                latest = {
                                  ...latest,
                                  duration: Math.min(nextDuration, endMinutes - originalStart),
                                }
                              } else {
                                const column = document
                                  .elementFromPoint(moveEvent.clientX, moveEvent.clientY)
                                  ?.closest('[data-staff-id]') as HTMLElement | null
                                const staffId = column?.dataset.staffId || latest.staffId
                                const dayValue = column?.dataset.day
                                const dayDate = dayValue ? new Date(dayValue) : latest.start
                                const delta =
                                  ((moveEvent.clientY - originY) / SLOT_HEIGHT) * slotMinutes
                                const nextStart = Math.min(
                                  Math.max(
                                    snapMinutes(originalStart + delta, slotMinutes),
                                    startMinutes
                                  ),
                                  Math.max(startMinutes, endMinutes - latest.duration)
                                )
                                latest = {
                                  ...latest,
                                  staffId,
                                  start: dateAtMinutes(dayDate, nextStart),
                                  duration: originalDuration,
                                }
                              }
                              setPreview(latest)
                            }

                            const onPointerUp = () => {
                              window.removeEventListener('pointermove', onPointerMove)
                              window.removeEventListener('pointerup', onPointerUp)
                              if (!moved) {
                                setPreview(null)
                                return
                              }
                              const next = latest
                              void onMove(
                                event.resource,
                                next.start,
                                next.staffId,
                                next.duration
                              ).finally(() => setPreview(null))
                            }

                            window.addEventListener('pointermove', onPointerMove)
                            window.addEventListener('pointerup', onPointerUp)
                          }}
                        >
                          {event.hasEmail ||
                          event.resource.notes ||
                          event.resource.status === 'cancelled' ||
                          event.kind === 'block' ? (
                            <span className="staff-cal-event-icons">
                              {event.hasEmail ? (
                                <FontAwesomeIcon icon={faEnvelope} title="Email Sent" />
                              ) : null}
                              {event.resource.notes ? (
                                <FontAwesomeIcon icon={faFile} title="Has Notes" />
                              ) : null}
                              {event.resource.status === 'cancelled' || event.kind === 'block' ? (
                                <FontAwesomeIcon
                                  icon={faBan}
                                  title={event.kind === 'block' ? 'Blocked' : 'Cancelled'}
                                />
                              ) : null}
                            </span>
                          ) : null}
                          <strong>{event.customer}</strong>
                          <span>{event.service}</span>
                          <span>
                            {timeLabel(startDate)} -{' '}
                            {timeLabel(new Date(startDate.getTime() + duration * 60_000))}
                          </span>
                          {active ? <span>{Math.round(duration)} min</span> : null}
                          {event.resource.notes ? <em>{event.resource.notes}</em> : null}
                          <span className="staff-cal-event-handle" aria-hidden="true" />
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function useEffectBody(
  scrollToTime: Date,
  dayKey: string,
  startMinutes: number,
  slotMinutes: number
) {
  const bodyRef = useMemo(() => ({ current: null as HTMLDivElement | null }), [])
  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const minutes = scrollToTime.getHours() * 60 + scrollToTime.getMinutes()
    body.scrollTop = Math.max(0, ((minutes - startMinutes) / slotMinutes) * SLOT_HEIGHT)
  }, [bodyRef, scrollToTime, dayKey, startMinutes, slotMinutes])
  return bodyRef
}

function BookingEvent({
  event,
  showTimezone,
  timezone,
}: {
  event: CalendarEvent
  showTimezone?: boolean
  timezone?: string
}) {
  const zone = timezoneLabel(timezone)
  const suffix = showTimezone && zone ? ` ${zone}` : ''
  return (
    <div className="gcal-event">
      <strong>{event.title}</strong>
      <span>
        {formatWallTime(event.start)}
        {suffix} - {formatWallTime(event.end)}
        {suffix}
      </span>
    </div>
  )
}

export default function CalendarPage() {
  const query = useAppointments()
  const save = useSaveAppointment()
  const cancel = useCancelAppointment()
  const customers = useQuery({
    queryKey: ['customers'],
    queryFn: () => api<any[]>('/staff/api/customers'),
  })
  const customerRows = useMemo(() => customers.data || [], [customers.data])
  const services = useQuery({
    queryKey: ['services'],
    queryFn: () => api<any[]>('/staff/api/services'),
  })
  const serviceRows = useMemo(() => services.data || [], [services.data])
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api<any[]>('/staff/api/staff') })
  const businessQuery = useBusiness()
  const [editing, setEditing] = useState<any>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [date, setDate] = useState(new Date())
  const [view, setView] = useState<CalendarView>('week')
  const [viewReady, setViewReady] = useState(false)
  const [miniMonth, setMiniMonth] = useState(() => startOfMonth(new Date()))
  const [hiddenStaff, setHiddenStaff] = useState<string[]>([])
  const [sideCollapsed, setSideCollapsed] = useState(() => readCollapsed('quikly-calendar-sidebar'))

  const nameOf = (rows: any[] | undefined, id: string, key: string) =>
    rows?.find((row) => row.id === id)?.[key] || id

  useEffect(() => {
    setMiniMonth(startOfMonth(date))
  }, [date])

  const partnerTimezone = businessQuery.data?.business.timezone || ''
  const events = useMemo<CalendarEvent[]>(() => {
    return (query.data || [])
      .filter((appointment) => !hiddenStaff.includes(appointment.staffId))
      .filter((appointment) => appointment.status !== 'cancelled')
      .map((appointment) => {
        const startInstant = new Date(appointment.startsAt)
        const kind = appointment.kind || 'booking'
        const durationMinutes = Math.max(Number(appointment.durationMinutes) || 30, 1)
        const start = partnerWallDate(startInstant, partnerTimezone)
        const end = partnerWallDate(
          new Date(startInstant.getTime() + durationMinutes * 60_000),
          partnerTimezone
        )
        const customer = appointment.customerId
          ? nameOf(customers.data, appointment.customerId, 'fullName')
          : ''
        const hasEmail = Boolean(
          appointment.customerId &&
          customers.data?.find((row) => row.id === appointment.customerId)?.email
        )
        const service = appointment.serviceId
          ? nameOf(services.data, appointment.serviceId, 'name')
          : ''
        const title =
          kind === 'task'
            ? appointment.title || 'Task'
            : kind === 'block'
              ? appointment.title ||
                blockTypeOptions.find((option) => option.value === appointment.blockType)?.label ||
                'Blocked'
              : `${customer} · ${service}`
        return {
          id: appointment.id,
          title,
          customer: kind === 'booking' ? customer : title,
          service: kind === 'booking' ? service : kind === 'task' ? 'Task' : 'Block',
          start,
          end,
          resourceId: appointment.staffId,
          resource: appointment,
          hasEmail,
          kind,
        }
      })
  }, [query.data, customers.data, services.data, hiddenStaff, partnerTimezone])

  function openBooking(appointment?: Appointment, slotStart?: Date, staffId?: string) {
    if (appointment) {
      const startsAt = toPartnerInput(appointment.startsAt, partnerTimezone)
      setEditing({
        ...appointment,
        kind: appointment.kind || 'booking',
        title: appointment.title || '',
        startsAt,
        endsAt: endLocal(appointment, partnerTimezone),
        endDate: startsAt.slice(0, 10),
        isAllDay: Boolean(appointment.isAllDay),
        blockType: appointment.blockType || 'blocked',
        customerId: appointment.customerId || '',
        serviceId: appointment.serviceId || '',
      })
      return
    }
    const startsAt = toLocalInput(slotStart || new Date())
    setEditing({
      kind: 'booking',
      staffId: staffId || '',
      customerId: '',
      serviceId: '',
      startsAt,
      endsAt: addMinutesLocal(startsAt, 15),
      endDate: startsAt.slice(0, 10),
      durationMinutes: 30,
      notes: '',
      title: '',
      isAllDay: false,
      blockType: 'blocked',
      status: 'booked',
    })
  }

  useEffect(() => {
    if (!editing) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (confirmCancel) {
        setConfirmCancel(false)
        return
      }
      setEditing(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing, confirmCancel])

  useEffect(() => {
    if (editing) return
    setConfirmCancel(false)
  }, [editing])

  function toggleStaff(id: string) {
    setHiddenStaff((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  const calendarSettings = businessQuery.data?.calendar
  const slotMinutes = calendarSettings?.slotMinutes || 15
  const weekStartsOn = calendarSettings?.weekStartsOn === 0 ? 0 : 1
  const scheduleMode = calendarSettings?.scheduleMode || 'staff'
  const hideStaffWithoutSchedule = Boolean(calendarSettings?.hideStaffWithoutSchedule)
  const showTimezone = Boolean(calendarSettings?.showTimezone)
  const hoursPadding = Number(calendarSettings?.hoursPadding || 0)

  useEffect(() => {
    if (viewReady || !calendarSettings?.defaultView) return
    setView(calendarSettings.defaultView)
    setViewReady(true)
  }, [calendarSettings?.defaultView, viewReady])

  const staffResources = useMemo<StaffResource[]>(() => {
    return (staff.data || [])
      .filter(
        (member) =>
          !hiddenStaff.includes(member.id) &&
          member.isActive !== false &&
          member.isActive !== 0 &&
          !(hideStaffWithoutSchedule && scheduleMode === 'staff' && !hasSchedule(member.schedule))
      )
      .map((member) => ({
        id: member.id,
        title: member.fullName,
        role:
          getJobTitleDisplayName(member.jobTitle) ||
          (member.role === 'owner' ? 'Owner' : 'Team member'),
        color: `#${(member.color || '111827').replace('#', '')}`,
      }))
  }, [staff.data, hiddenStaff, hideStaffWithoutSchedule, scheduleMode])
  const scheduleDays = useMemo(() => {
    if (view === 'day') {
      const day = new Date(date)
      day.setHours(0, 0, 0, 0)
      return [day]
    }
    if (view === '3day') {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      return Array.from({ length: 3 }, (_, index) => {
        const day = new Date(start)
        day.setDate(start.getDate() + index)
        return day
      })
    }
    const start = startOfWeek(date, weekStartsOn)
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start)
      day.setDate(start.getDate() + index)
      return day
    })
  }, [date, view, weekStartsOn])

  const today = partnerToday(partnerTimezone)
  const cells = monthCells(miniMonth, weekStartsOn)
  const weekdays = Array.from(
    { length: 7 },
    (_, index) => weekdayLetters[(weekStartsOn + index) % 7]
  )
  const visibleRange = useMemo(() => {
    const hours = businessQuery.data?.hours || []
    const openHours = hours.filter((hour) => !hour.isClosed)
    const opens = openHours.map((hour) => minutesOf(hour.opensAt))
    const closes = openHours.map((hour) => minutesOf(hour.closesAt))
    const start = Math.max(0, (opens.length ? Math.min(...opens) : 6 * 60) - hoursPadding * 60)
    const end = Math.min(
      24 * 60,
      (closes.length ? Math.max(...closes) : 21 * 60) + hoursPadding * 60
    )
    return { start, end: Math.max(end, start + slotMinutes) }
  }, [businessQuery.data, hoursPadding, slotMinutes])

  function slotIsBusinessClosed(day: Date, minutes: number) {
    const weekday = day.getDay()
    const businessHours = (businessQuery.data?.hours || []).filter(
      (hour) => Number(hour.weekday) === weekday && !hour.isClosed
    )
    if (!businessHours.length) return true
    return !businessHours.some(
      (hour) => minutes >= minutesOf(hour.opensAt) && minutes < minutesOf(hour.closesAt)
    )
  }

  function slotIsOpen(staffId: string, day: Date, minutes: number) {
    const weekday = day.getDay()
    const businessHours = (businessQuery.data?.hours || []).filter(
      (hour) => Number(hour.weekday) === weekday && !hour.isClosed
    )
    const inRanges = (ranges: HourRange[]) =>
      ranges.some(
        (range) => minutes >= minutesOf(range.opensAt) && minutes < minutesOf(range.closesAt)
      )
    if (scheduleMode === 'service') {
      return inRanges(
        businessHours.map((hour) => ({ opensAt: hour.opensAt, closesAt: hour.closesAt }))
      )
    }
    const member = (staff.data || []).find((row) => row.id === staffId)
    const daySchedule = member?.schedule?.find((item: any) => Number(item.weekday) === weekday)
    if (!daySchedule) {
      return inRanges(
        businessHours.map((hour) => ({ opensAt: hour.opensAt, closesAt: hour.closesAt }))
      )
    }
    if (daySchedule.isClosed) return false
    return inRanges(daySchedule.ranges || [])
  }
  const scrollToTime = useMemo(() => {
    const hours = businessQuery.data?.hours || []
    const openHours = hours.filter((hour) => !hour.isClosed)
    const dayHours = openHours.find((hour) => Number(hour.weekday) === date.getDay())
    const opensAt =
      view === 'day' && dayHours
        ? dayHours.opensAt
        : openHours.map((hour) => hour.opensAt).sort()[0]
    const [hourText, minuteText] = (opensAt || '09:00').split(':')
    const next = new Date()
    next.setHours(Number(hourText) || 0, Number(minuteText) || 0, 0, 0)
    return next
  }, [businessQuery.data, date, view])

  return (
    <StaffLayout compact>
      <div className="gcal-shell">
        <header className="gcal-topbar">
          <h1>Calendar</h1>
          <button
            type="button"
            className="gcal-today"
            onClick={() => setDate(partnerToday(partnerTimezone))}
          >
            Today
          </button>
          <div className="gcal-nav">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => setDate((current) => shiftDate(current, view, -1))}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => setDate((current) => shiftDate(current, view, 1))}
            >
              ›
            </button>
          </div>
          <p className="gcal-range">{rangeLabel(date, view, weekStartsOn)}</p>
          <div className="gcal-toolbar-end">
            <div className="gcal-view">
              <Select
                aria-label="Calendar view"
                classNamePrefix="gcal-select"
                isSearchable={false}
                options={viewOptions}
                value={viewOptions.find((option) => option.value === view)}
                onChange={(option) => {
                  if (option) setView(option.value)
                }}
                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                menuPosition="fixed"
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 }),
                }}
              />
            </div>
            <ThemeToggle />
          </div>
        </header>

        {editing
          ? createPortal(
              <div
                className="gcal-modal-backdrop"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setEditing(null)
                }}
              >
                <form
                  className="gcal-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="booking-modal-title"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    const kind = editing.kind || 'booking'
                    if (
                      kind === 'booking' &&
                      (!editing.customerId || !editing.serviceId || !editing.staffId)
                    ) {
                      toast.error('Choose a customer, service, and staff member.')
                      return
                    }
                    if (kind === 'task' && !editing.title?.trim()) {
                      toast.error('Enter a task title.')
                      return
                    }
                    if (kind !== 'booking' && !editing.staffId) {
                      toast.error('Choose a staff member.')
                      return
                    }
                    try {
                      const date = splitStartsAt(editing.startsAt).date
                      await save.mutateAsync({
                        id: editing.id,
                        kind,
                        staffId: editing.staffId,
                        customerId: editing.customerId || null,
                        serviceId: kind === 'booking' ? editing.serviceId : null,
                        startsAt:
                          kind === 'task' && editing.isAllDay
                            ? partnerInputToIso(`${date}T00:00`, partnerTimezone)
                            : partnerInputToIso(editing.startsAt, partnerTimezone),
                        endsAt: editing.endsAt
                          ? partnerInputToIso(editing.endsAt, partnerTimezone)
                          : null,
                        endDate: kind === 'block' ? editing.endDate : null,
                        durationMinutes: Number(editing.durationMinutes) || 30,
                        notes: editing.notes || null,
                        title: editing.title || null,
                        isAllDay: Boolean(editing.isAllDay),
                        blockType: editing.blockType || 'blocked',
                      })
                      setEditing(null)
                      toast.success(
                        kind === 'task'
                          ? 'Task saved.'
                          : kind === 'block'
                            ? 'Block saved.'
                            : 'Booking saved.'
                      )
                    } catch (error) {
                      toastError(error, 'Could not save this calendar entry.')
                    }
                  }}
                >
                  <div className="gcal-modal-header">
                    <h2 id="booking-modal-title">{modalTitle(editing)}</h2>
                    <button
                      type="button"
                      className="gcal-modal-close"
                      aria-label="Close"
                      onClick={() => setEditing(null)}
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                  </div>
                  <div className="gcal-modal-body">
                    {editing.id ? null : (
                      <div
                        className="gcal-modal-kind-tabs"
                        role="tablist"
                        aria-label="Calendar entry"
                      >
                        {(
                          [
                            ['booking', 'Booking'],
                            ['task', 'Task'],
                            ['block', 'Block'],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            role="tab"
                            aria-selected={(editing.kind || 'booking') === value}
                            className={
                              (editing.kind || 'booking') === value ? 'is-active' : undefined
                            }
                            onClick={() => setEditing({ ...editing, kind: value })}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                    {(editing.kind || 'booking') === 'booking' ? (
                      <div>
                        <div className="gcal-modal-row gcal-modal-when-row">
                          <FontAwesomeIcon icon={faCalendar} />
                          <div className="gcal-modal-when-fields">
                            <label>
                              <DatePicker
                                selected={parseDateValue(splitStartsAt(editing.startsAt).date)}
                                onChange={(date: Date | null) => {
                                  if (!date) return
                                  const current = splitStartsAt(editing.startsAt)
                                  setEditing({
                                    ...editing,
                                    startsAt: `${formatDateValue(date)}T${current.time}`,
                                  })
                                }}
                                dateFormat="yyyy-MM-dd"
                                aria-label="Date"
                                className="gcal-modal-when-input"
                                wrapperClassName="quikly-datepicker-field"
                                calendarClassName="quikly-datepicker"
                                popperClassName="quikly-datepicker-popper"
                                popperPlacement="bottom-start"
                                popperProps={{ strategy: 'fixed' }}
                                portalId="quikly-datepicker-portal"
                                showPopperArrow={false}
                              />
                            </label>
                            <AppSelect
                              name="bookingTime"
                              ariaLabel="Time"
                              value={splitStartsAt(editing.startsAt).time}
                              onChange={(time) => {
                                const current = splitStartsAt(editing.startsAt)
                                setEditing({
                                  ...editing,
                                  startsAt: `${current.date}T${time}`,
                                })
                              }}
                              options={appointmentTimeOptions(
                                slotMinutes,
                                splitStartsAt(editing.startsAt).time
                              )}
                            />
                          </div>
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faUser} />
                          <CustomerPicker
                            value={editing.customerId}
                            customers={customerRows}
                            onChange={(value) => setEditing({ ...editing, customerId: value })}
                          />
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faScissors} />
                          <ServicePicker
                            value={editing.serviceId}
                            services={serviceRows}
                            onChange={(value) => {
                              const service = serviceRows.find((row) => row.id === value)
                              setEditing({
                                ...editing,
                                serviceId: value,
                                durationMinutes: value
                                  ? service?.durationMinutes || editing.durationMinutes || 30
                                  : editing.durationMinutes || 30,
                              })
                            }}
                          />
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faUserTie} />
                          <AppSelect
                            name="staffId"
                            ariaLabel="Add staff"
                            placeholder="Add staff"
                            value={editing.staffId}
                            onChange={(value) => setEditing({ ...editing, staffId: value })}
                            options={(staff.data || [])
                              .filter(
                                (row) =>
                                  (row.isActive !== false && row.isActive !== 0) ||
                                  row.id === editing?.staffId
                              )
                              .map((row) => ({
                                value: row.id,
                                label: row.fullName,
                              }))}
                          />
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faAlignLeft} />
                          <label className="gcal-modal-notes">
                            <textarea
                              rows={3}
                              aria-label="Notes"
                              value={editing.notes || ''}
                              onChange={(event) =>
                                setEditing({ ...editing, notes: event.target.value })
                              }
                              placeholder="Add note"
                            />
                          </label>
                        </div>
                      </div>
                    ) : null}
                    {(editing.kind || 'booking') === 'task' ? (
                      <>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faAlignLeft} />
                          <label className="gcal-modal-title-field">
                            <FormTextarea
                              className="gcal-modal-when-input gcal-modal-title-input"
                              placeholder="Add task"
                              aria-label="Task title"
                              value={editing.title || ''}
                              onChange={(event) =>
                                setEditing({ ...editing, title: event.target.value })
                              }
                            />
                          </label>
                        </div>
                        <div className="gcal-modal-row gcal-modal-when-row">
                          <FontAwesomeIcon icon={faClock} />
                          <div className="gcal-modal-when-fields">
                            <DatePicker
                              selected={parseDateValue(splitStartsAt(editing.startsAt).date)}
                              onChange={(date: Date | null) => {
                                if (!date) return
                                const nextDate = formatDateValue(date)
                                setEditing({
                                  ...editing,
                                  startsAt: `${nextDate}T${splitStartsAt(editing.startsAt).time}`,
                                  endsAt: `${nextDate}T${splitStartsAt(editing.endsAt || editing.startsAt).time}`,
                                })
                              }}
                              dateFormat="yyyy-MM-dd"
                              aria-label="Task date"
                              className="gcal-modal-when-input"
                              wrapperClassName="quikly-datepicker-field"
                              calendarClassName="quikly-datepicker"
                              popperClassName="quikly-datepicker-popper"
                              popperPlacement="bottom-start"
                              popperProps={{ strategy: 'fixed' }}
                              portalId="quikly-datepicker-portal"
                              showPopperArrow={false}
                            />
                            {editing.isAllDay ? (
                              <span className="gcal-modal-all-day-label">All day</span>
                            ) : (
                              <div className="gcal-modal-time-range">
                                <AppSelect
                                  name="taskStartTime"
                                  ariaLabel="Task start time"
                                  value={splitStartsAt(editing.startsAt).time}
                                  onChange={(time) => {
                                    const date = splitStartsAt(editing.startsAt).date
                                    const start = `${date}T${time}`
                                    setEditing({
                                      ...editing,
                                      startsAt: start,
                                      endsAt: addMinutesLocal(start, 15),
                                    })
                                  }}
                                  options={appointmentTimeOptions(
                                    slotMinutes,
                                    splitStartsAt(editing.startsAt).time
                                  )}
                                />
                                <AppSelect
                                  name="taskEndTime"
                                  ariaLabel="Task end time"
                                  value={splitStartsAt(editing.endsAt || editing.startsAt).time}
                                  onChange={(time) => {
                                    const date = splitStartsAt(editing.startsAt).date
                                    setEditing({
                                      ...editing,
                                      endsAt: `${date}T${time}`,
                                    })
                                  }}
                                  options={appointmentTimeOptions(
                                    slotMinutes,
                                    splitStartsAt(editing.endsAt || editing.startsAt).time
                                  )}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        <label className="gcal-modal-switch">
                          <Switch
                            id="taskAllDay"
                            checked={!!editing.isAllDay}
                            onChange={(checked) => setEditing({ ...editing, isAllDay: checked })}
                          />
                          All day
                        </label>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faUserTie} />
                          <AppSelect
                            name="taskStaffId"
                            ariaLabel="Add assignee"
                            placeholder="Add assignee"
                            value={editing.staffId}
                            onChange={(value) => setEditing({ ...editing, staffId: value })}
                            options={(staff.data || [])
                              .filter((row) => row.isActive !== false && row.isActive !== 0)
                              .map((row) => ({
                                value: row.id,
                                label: row.fullName,
                              }))}
                          />
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faUser} />
                          <CustomerPicker
                            value={editing.customerId || ''}
                            customers={customerRows}
                            onChange={(value) => setEditing({ ...editing, customerId: value })}
                          />
                        </div>
                      </>
                    ) : null}
                    {(editing.kind || 'booking') === 'block' ? (
                      <>
                        <div className="gcal-modal-row gcal-modal-when-row">
                          <FontAwesomeIcon icon={faCalendar} />
                          <div className="gcal-modal-when-fields">
                            <DatePicker
                              selected={parseDateValue(splitStartsAt(editing.startsAt).date)}
                              onChange={(date: Date | null) => {
                                if (!date) return
                                const nextDate = formatDateValue(date)
                                setEditing({
                                  ...editing,
                                  startsAt: `${nextDate}T${splitStartsAt(editing.startsAt).time}`,
                                  endsAt: `${nextDate}T${splitStartsAt(editing.endsAt || editing.startsAt).time}`,
                                  endDate:
                                    editing.endDate && editing.endDate >= nextDate
                                      ? editing.endDate
                                      : nextDate,
                                })
                              }}
                              dateFormat="yyyy-MM-dd"
                              aria-label="Block start date"
                              className="gcal-modal-when-input"
                              wrapperClassName="quikly-datepicker-field"
                              calendarClassName="quikly-datepicker"
                              popperClassName="quikly-datepicker-popper"
                              popperPlacement="bottom-start"
                              popperProps={{ strategy: 'fixed' }}
                              portalId="quikly-datepicker-portal"
                              showPopperArrow={false}
                            />
                            <DatePicker
                              selected={parseDateValue(
                                editing.endDate || splitStartsAt(editing.startsAt).date
                              )}
                              onChange={(date: Date | null) => {
                                if (!date) return
                                setEditing({ ...editing, endDate: formatDateValue(date) })
                              }}
                              dateFormat="yyyy-MM-dd"
                              aria-label="Block end date"
                              className="gcal-modal-when-input"
                              wrapperClassName="quikly-datepicker-field"
                              calendarClassName="quikly-datepicker"
                              popperClassName="quikly-datepicker-popper"
                              popperPlacement="bottom-start"
                              popperProps={{ strategy: 'fixed' }}
                              portalId="quikly-datepicker-portal"
                              showPopperArrow={false}
                            />
                          </div>
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faClock} />
                          <div className="gcal-modal-time-range">
                            <AppSelect
                              name="blockStartTime"
                              ariaLabel="Block start time"
                              value={splitStartsAt(editing.startsAt).time}
                              onChange={(time) => {
                                const date = splitStartsAt(editing.startsAt).date
                                const start = `${date}T${time}`
                                setEditing({
                                  ...editing,
                                  startsAt: start,
                                  endsAt: addMinutesLocal(start, 30),
                                })
                              }}
                              options={appointmentTimeOptions(
                                slotMinutes,
                                splitStartsAt(editing.startsAt).time
                              )}
                            />
                            <AppSelect
                              name="blockEndTime"
                              ariaLabel="Block end time"
                              value={splitStartsAt(editing.endsAt || editing.startsAt).time}
                              onChange={(time) => {
                                const date = splitStartsAt(editing.startsAt).date
                                setEditing({
                                  ...editing,
                                  endsAt: `${date}T${time}`,
                                })
                              }}
                              options={appointmentTimeOptions(
                                slotMinutes,
                                splitStartsAt(editing.endsAt || editing.startsAt).time
                              )}
                            />
                          </div>
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faUserTie} />
                          <AppSelect
                            name="blockStaffId"
                            ariaLabel="Add staff"
                            placeholder="Add staff"
                            value={editing.staffId}
                            onChange={(value) => setEditing({ ...editing, staffId: value })}
                            options={(staff.data || [])
                              .filter((row) => row.isActive !== false && row.isActive !== 0)
                              .map((row) => ({
                                value: row.id,
                                label: row.fullName,
                              }))}
                          />
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faScissors} />
                          <AppSelect
                            name="blockType"
                            ariaLabel="Select appointment type"
                            placeholder="Select appointment type"
                            value={editing.blockType || 'blocked'}
                            onChange={(value) => setEditing({ ...editing, blockType: value })}
                            options={blockTypeOptions}
                          />
                        </div>
                        <div className="gcal-modal-row">
                          <FontAwesomeIcon icon={faAlignLeft} />
                          <label className="gcal-modal-notes">
                            <textarea
                              rows={3}
                              aria-label="Block notes"
                              value={editing.notes || ''}
                              onChange={(event) =>
                                setEditing({ ...editing, notes: event.target.value })
                              }
                              placeholder="Add a reason for blocking this time slot..."
                            />
                          </label>
                        </div>
                      </>
                    ) : null}
                    <div className="gcal-modal-actions">
                      <div className="gcal-modal-secondary">
                        {editing.id ? (
                          <button
                            type="button"
                            className="gcal-modal-cancel-booking"
                            onClick={() => setConfirmCancel(true)}
                          >
                            {(editing.kind || 'booking') === 'booking'
                              ? 'Cancel booking'
                              : (editing.kind || 'booking') === 'task'
                                ? 'Delete task'
                                : 'Delete block'}
                          </button>
                        ) : (
                          <FormCancelButton onClick={() => setEditing(null)} />
                        )}
                      </div>
                      <div className="gcal-modal-actions-end">
                        {editing.id ? <FormCancelButton onClick={() => setEditing(null)} /> : null}
                        <FormSubmitButton
                          mode={editing.id ? 'edit' : 'create'}
                          resourceLabel={editing.kind || 'booking'}
                          isPending={save.isPending}
                        />
                      </div>
                    </div>
                  </div>
                </form>
              </div>,
              document.body
            )
          : null}

        {confirmCancel && editing?.id ? (
          <ConfirmDialog
            title={
              (editing.kind || 'booking') === 'booking'
                ? 'Cancel booking'
                : (editing.kind || 'booking') === 'task'
                  ? 'Delete task'
                  : 'Delete block'
            }
            message={
              (editing.kind || 'booking') === 'booking'
                ? 'This appointment will be cancelled.'
                : (editing.kind || 'booking') === 'task'
                  ? 'This task will be deleted.'
                  : 'This block will be deleted.'
            }
            confirmLabel={
              (editing.kind || 'booking') === 'booking'
                ? 'Cancel booking'
                : (editing.kind || 'booking') === 'task'
                  ? 'Delete task'
                  : 'Delete block'
            }
            cancelLabel={(editing.kind || 'booking') === 'booking' ? 'Keep booking' : 'Keep'}
            pending={cancel.isPending}
            onCancel={() => setConfirmCancel(false)}
            onConfirm={async () => {
              try {
                await cancel.mutateAsync(editing.id)
                setConfirmCancel(false)
                setEditing(null)
                toast.success(
                  (editing.kind || 'booking') === 'booking'
                    ? 'Booking cancelled.'
                    : (editing.kind || 'booking') === 'task'
                      ? 'Task deleted.'
                      : 'Block deleted.'
                )
              } catch (error) {
                toastError(error, 'Could not remove this calendar entry.')
              }
            }}
          />
        ) : null}

        <div className="gcal-body">
          <aside className={`gcal-side${sideCollapsed ? ' is-collapsed' : ''}`}>
            <div className="gcal-side-actions">
              {sideCollapsed ? null : (
                <button type="button" className="gcal-create" onClick={() => openBooking()}>
                  <span>+</span>
                  Create
                </button>
              )}
              <button
                type="button"
                className="gcal-side-toggle"
                title={sideCollapsed ? 'Show calendar sidebar' : 'Hide calendar sidebar'}
                aria-label={sideCollapsed ? 'Show calendar sidebar' : 'Hide calendar sidebar'}
                aria-expanded={!sideCollapsed}
                onClick={() =>
                  setSideCollapsed((current) => {
                    const next = !current
                    saveCollapsed('quikly-calendar-sidebar', next)
                    return next
                  })
                }
              >
                <FontAwesomeIcon icon={faBars} />
              </button>
            </div>
            {sideCollapsed ? null : (
              <>
                <div className="gcal-mini">
                  <div className="gcal-mini-head">
                    <strong>{dayjs(miniMonth).format('MMMM YYYY')}</strong>
                    <div>
                      <button
                        type="button"
                        aria-label="Previous month"
                        onClick={() =>
                          setMiniMonth(
                            (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1)
                          )
                        }
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        aria-label="Next month"
                        onClick={() =>
                          setMiniMonth(
                            (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1)
                          )
                        }
                      >
                        ›
                      </button>
                    </div>
                  </div>
                  <div className="gcal-mini-grid">
                    {weekdays.map((day, index) => (
                      <span key={`${day}-${index}`} className="gcal-mini-dow">
                        {day}
                      </span>
                    ))}
                    {cells.map((cell) => {
                      const outside = cell.getMonth() !== miniMonth.getMonth()
                      const isToday = sameDay(cell, today)
                      const selected = sameDay(cell, date)
                      return (
                        <button
                          type="button"
                          key={cell.toISOString()}
                          className={`gcal-mini-day${outside ? ' is-outside' : ''}${isToday ? ' is-today' : ''}${selected ? ' is-selected' : ''}`}
                          onClick={() => setDate(cell)}
                        >
                          {cell.getDate()}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="gcal-staff">
                  <p>Staff</p>
                  {(staff.data || [])
                    .filter(
                      (member) =>
                        member.isActive !== false &&
                        member.isActive !== 0 &&
                        !(
                          hideStaffWithoutSchedule &&
                          scheduleMode === 'staff' &&
                          !hasSchedule(member.schedule)
                        )
                    )
                    .map((member) => {
                      const visible = !hiddenStaff.includes(member.id)
                      const color = `#${(member.color || '111827').replace('#', '')}`
                      return (
                        <label key={member.id}>
                          <input
                            type="checkbox"
                            checked={visible}
                            onChange={() => toggleStaff(member.id)}
                          />
                          <span className="gcal-staff-dot" style={{ background: color }} />
                          {member.fullName}
                        </label>
                      )
                    })}
                </div>
              </>
            )}
          </aside>

          <div className="quikly-calendar gcal-main">
            {query.isLoading ? <p className="gcal-loading">Loading bookings...</p> : null}
            {view === 'day' || view === 'week' || view === '3day' ? (
              <StaffSchedule
                days={scheduleDays}
                staff={staffResources}
                events={events}
                scrollToTime={scrollToTime}
                slotMinutes={slotMinutes}
                startMinutes={visibleRange.start}
                endMinutes={visibleRange.end}
                showTimezone={showTimezone}
                timezone={businessQuery.data?.business.timezone || ''}
                isOpen={slotIsOpen}
                isBusinessClosed={slotIsBusinessClosed}
                onAdd={(startsAt, staffId) => openBooking(undefined, startsAt, staffId)}
                onOpen={(appointment) => openBooking(appointment)}
                onMove={async (appointment, startsAt, staffId, durationMinutes) => {
                  const kind = appointment.kind || 'booking'
                  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000)
                  try {
                    await save.mutateAsync({
                      id: appointment.id,
                      kind,
                      staffId,
                      customerId: appointment.customerId,
                      serviceId: appointment.serviceId,
                      startsAt: partnerWallToIso(startsAt, partnerTimezone),
                      endsAt: kind === 'booking' ? null : partnerWallToIso(endsAt, partnerTimezone),
                      durationMinutes: Math.round(durationMinutes),
                      notes: appointment.notes,
                      title: appointment.title,
                      isAllDay: Boolean(appointment.isAllDay),
                      blockType: appointment.blockType || 'blocked',
                    })
                    toast.success(
                      kind === 'task'
                        ? 'Task updated.'
                        : kind === 'block'
                          ? 'Block updated.'
                          : 'Booking updated.'
                    )
                  } catch (error) {
                    toastError(error, 'Could not move this calendar entry.')
                  }
                }}
              />
            ) : (
              <Calendar
                key={`calendar-${view}-${date.toDateString()}-${scrollToTime.getHours()}-${scrollToTime.getMinutes()}-${staffResources.map((member) => member.id).join(',')}`}
                localizer={localizer}
                scrollToTime={scrollToTime}
                events={events}
                startAccessor="start"
                endAccessor="end"
                date={date}
                view={view as View}
                views={['month', 'week', 'day', 'agenda']}
                onNavigate={setDate}
                onView={setView}
                toolbar={false}
                selectable
                popup
                step={slotMinutes}
                timeslots={1}
                formats={{
                  timeGutterFormat: (value: Date) => formatWallTime(value),
                  weekdayFormat: (value: Date) => dayjs(value).format('ddd').toUpperCase(),
                }}
                components={{
                  week: { header: DayHeader },
                  day: { header: DayHeader },
                  event: (props: { event: CalendarEvent }) => (
                    <BookingEvent
                      event={props.event}
                      showTimezone={showTimezone}
                      timezone={businessQuery.data?.business.timezone}
                    />
                  ),
                }}
                onSelectSlot={(slot) =>
                  openBooking(
                    undefined,
                    slot.start,
                    slot.resourceId ? String(slot.resourceId) : undefined
                  )
                }
                onSelectEvent={(event) => openBooking(event.resource)}
                eventPropGetter={(event) => ({
                  className: `gcal-status-${event.resource.status}`,
                  style: { border: 'none' },
                })}
                style={{ height: 'calc(100vh - 120px)', minHeight: 640 }}
              />
            )}
          </div>
        </div>
      </div>
    </StaffLayout>
  )
}
