import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useQuery } from '@tanstack/react-query'
import { Calendar, dayjsLocalizer, type View } from 'react-big-calendar'
import Select from 'react-select'
import dayjs from 'dayjs'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faAlignLeft,
  faClock,
  faGripLines,
  faScissors,
  faUser,
  faUserTie,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import StaffLayout from '~/layouts/StaffLayout'
import DateTimePicker from '~/ui/forms/DateTimePicker'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import CustomerPicker from '~/ui/forms/CustomerPicker'
import { FormCancelButton, FormSubmitButton } from '~/ui/components/ThemedFormActionButtons'
import { api } from '~/lib/api'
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
}

type StaffResource = {
  id: string
  title: string
  role: string
  color: string
}

const SLOT_MINUTES = 15
const SLOT_HEIGHT = 32

const localizer = dayjsLocalizer(dayjs)
const viewOptions: { value: View; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'agenda', label: 'Agenda' },
]
const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function bookingWhen(startsAt: string, durationMinutes: number) {
  const match = startsAt.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
  if (!match) return startsAt
  const start = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5])
  )
  const end = new Date(start.getTime() + Math.max(durationMinutes, 1) * 60_000)
  return `${dayjs(start).format('dddd, D MMMM')} · ${dayjs(start).format('h:mma')} – ${dayjs(end).format('h:mma')}`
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

function monthCells(month: Date) {
  const first = startOfMonth(month)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  return Array.from({ length: 42 }, (_, index) => {
    const cell = new Date(start)
    cell.setDate(start.getDate() + index)
    return cell
  })
}

function shiftDate(current: Date, view: View, direction: -1 | 1) {
  const next = new Date(current)
  if (view === 'day') next.setDate(next.getDate() + direction)
  else if (view === 'month') next.setMonth(next.getMonth() + direction)
  else next.setDate(next.getDate() + direction * 7)
  return next
}

function rangeLabel(date: Date, view: View) {
  if (view === 'day') return dayjs(date).format('MMMM D, YYYY')
  if (view === 'week') {
    const start = startOfWeek(date)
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

function startOfWeek(value: Date) {
  const start = new Date(value)
  const day = start.getDay()
  start.setDate(start.getDate() + (day === 0 ? -6 : 1 - day))
  start.setHours(0, 0, 0, 0)
  return start
}

function StaffSchedule({
  days,
  staff,
  events,
  scrollToTime,
  onAdd,
  onOpen,
}: {
  days: Date[]
  staff: StaffResource[]
  events: CalendarEvent[]
  scrollToTime: Date
  onAdd: (startsAt: Date, staffId: string) => void
  onOpen: (appointment: Appointment) => void
}) {
  const bodyRef = useEffectBody(scrollToTime, days[0]?.toDateString() || '')
  const startMinutes = 6 * 60
  const endMinutes = 21 * 60
  const slots = Array.from(
    { length: (endMinutes - startMinutes) / SLOT_MINUTES },
    (_, index) => startMinutes + index * SLOT_MINUTES
  )
  const today = new Date()

  return (
    <div className="staff-cal">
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
      <div className="staff-cal-body" ref={bodyRef}>
        <div className="staff-cal-times">
          {slots.map((minutes) => {
            const hour = Math.floor(minutes / 60)
            const minute = minutes % 60
            const label = dayjs().hour(hour).minute(minute).format('h:mm a')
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
              const columnEvents = events.filter(
                (event) => event.resourceId === member.id && sameDay(event.start, day)
              )
              return (
                <div className="staff-cal-col" key={member.id}>
                  {slots.map((minutes) => {
                    const startsAt = new Date(day)
                    startsAt.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
                    const slotEnd = new Date(startsAt.getTime() + SLOT_MINUTES * 60_000)
                    const covered = columnEvents.some(
                      (event) => event.start < slotEnd && event.end > startsAt
                    )
                    return (
                      <button
                        type="button"
                        key={minutes}
                        className="staff-cal-slot"
                        onClick={() => onAdd(startsAt, member.id)}
                      >
                        {covered ? '' : '+ Add'}
                      </button>
                    )
                  })}
                  {columnEvents.map((event) => {
                    const start = event.start.getHours() * 60 + event.start.getMinutes()
                    const duration = Math.max(
                      (event.end.getTime() - event.start.getTime()) / 60_000,
                      SLOT_MINUTES
                    )
                    const top = ((start - startMinutes) / SLOT_MINUTES) * SLOT_HEIGHT
                    const height = (duration / SLOT_MINUTES) * SLOT_HEIGHT
                    return (
                      <button
                        type="button"
                        key={event.id}
                        className={`staff-cal-event gcal-status-${event.resource.status}`}
                        style={{
                          top,
                          height,
                          background:
                            staff.find((member) => member.id === event.resourceId)?.color ||
                            '#111827',
                        }}
                        onClick={() => onOpen(event.resource)}
                      >
                        <strong>{event.customer}</strong>
                        <span>{event.service}</span>
                        <span>
                          {dayjs(event.start).format('h:mm A')} -{' '}
                          {dayjs(event.end).format('h:mm A')}
                        </span>
                        {event.resource.notes ? <em>{event.resource.notes}</em> : null}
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
  )
}

function useEffectBody(scrollToTime: Date, dayKey: string) {
  const bodyRef = useMemo(() => ({ current: null as HTMLDivElement | null }), [])
  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const minutes = scrollToTime.getHours() * 60 + scrollToTime.getMinutes()
    body.scrollTop = Math.max(0, ((minutes - 6 * 60) / SLOT_MINUTES) * SLOT_HEIGHT)
  }, [bodyRef, scrollToTime, dayKey])
  return bodyRef
}

function BookingEvent({ event }: { event: CalendarEvent }) {
  return (
    <div className="gcal-event">
      <strong>{event.title}</strong>
      <span>
        {dayjs(event.start).format('h:mm A')} – {dayjs(event.end).format('h:mm A')}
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
  const services = useQuery({
    queryKey: ['services'],
    queryFn: () => api<any[]>('/staff/api/services'),
  })
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api<any[]>('/staff/api/staff') })
  const businessQuery = useBusiness()
  const [editing, setEditing] = useState<any>(null)
  const [date, setDate] = useState(new Date())
  const [view, setView] = useState<View>('week')
  const [message, setMessage] = useState('')
  const [miniMonth, setMiniMonth] = useState(() => startOfMonth(new Date()))
  const [hiddenStaff, setHiddenStaff] = useState<string[]>([])
  const [formError, setFormError] = useState('')

  const nameOf = (rows: any[] | undefined, id: string, key: string) =>
    rows?.find((row) => row.id === id)?.[key] || id

  useEffect(() => {
    setMiniMonth(startOfMonth(date))
  }, [date])

  const events = useMemo<CalendarEvent[]>(() => {
    return (query.data || [])
      .filter((appointment) => !hiddenStaff.includes(appointment.staffId))
      .map((appointment) => {
        const start = new Date(appointment.startsAt)
        const end = new Date(
          start.getTime() + Math.max(appointment.durationMinutes || 30, 1) * 60_000
        )
        const customer = nameOf(customers.data, appointment.customerId, 'fullName')
        const service = nameOf(services.data, appointment.serviceId, 'name')
        return {
          id: appointment.id,
          title: `${customer} · ${service}`,
          customer,
          service,
          start,
          end,
          resourceId: appointment.staffId,
          resource: appointment,
        }
      })
  }, [query.data, customers.data, services.data, hiddenStaff])

  function openBooking(appointment?: Appointment, startsAt?: Date, staffId?: string) {
    setMessage('')
    setFormError('')
    if (appointment) {
      setEditing({ ...appointment, startsAt: toLocalInput(appointment.startsAt) })
      return
    }
    setEditing({
      staffId: staffId || '',
      customerId: '',
      serviceId: '',
      startsAt: toLocalInput(startsAt || new Date()),
      durationMinutes: 30,
      notes: '',
      status: 'booked',
    })
  }

  useEffect(() => {
    if (!editing) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setEditing(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing])

  function toggleStaff(id: string) {
    setHiddenStaff((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  const staffResources = useMemo<StaffResource[]>(() => {
    return (staff.data || [])
      .filter(
        (member) =>
          !hiddenStaff.includes(member.id) &&
          member.isActive !== false &&
          member.isActive !== 0 &&
          member.isBookable !== false &&
          member.isBookable !== 0
      )
      .map((member) => ({
        id: member.id,
        title: member.fullName,
        role: member.jobTitle || (member.role === 'owner' ? 'Owner' : 'Team member'),
        color: `#${(member.color || '111827').replace('#', '')}`,
      }))
  }, [staff.data, hiddenStaff])
  const scheduleDays = useMemo(() => {
    if (view === 'day') {
      const day = new Date(date)
      day.setHours(0, 0, 0, 0)
      return [day]
    }
    const start = startOfWeek(date)
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start)
      day.setDate(start.getDate() + index)
      return day
    })
  }, [date, view])

  const today = new Date()
  const cells = monthCells(miniMonth)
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
          <button type="button" className="gcal-today" onClick={() => setDate(new Date())}>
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
          <p className="gcal-range">{rangeLabel(date, view)}</p>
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
        </header>

        {message ? <p className="gcal-message">{message}</p> : null}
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
                    setFormError('')
                    if (!editing.customerId || !editing.serviceId || !editing.staffId) {
                      setFormError('Choose a customer, service, and staff member.')
                      return
                    }
                    try {
                      await save.mutateAsync({
                        ...editing,
                        startsAt: new Date(editing.startsAt).toISOString(),
                        durationMinutes: Number(editing.durationMinutes) || 30,
                      })
                      setEditing(null)
                      setMessage('Booking saved.')
                    } catch (error) {
                      setFormError(
                        error instanceof Error ? error.message : 'Could not save booking.'
                      )
                    }
                  }}
                >
                  <div className="gcal-modal-bar">
                    <FontAwesomeIcon icon={faGripLines} className="gcal-modal-grip" />
                    <button
                      type="button"
                      className="gcal-modal-close"
                      aria-label="Close"
                      onClick={() => setEditing(null)}
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                  </div>
                  <h2 id="booking-modal-title" className="gcal-modal-title">
                    {editing.serviceId
                      ? nameOf(services.data, editing.serviceId, 'name')
                      : 'Add booking'}
                  </h2>
                  <div className="gcal-modal-tabs">
                    <span className="is-active">Booking</span>
                  </div>
                  <div className="gcal-modal-row">
                    <FontAwesomeIcon icon={faClock} />
                    <div>
                      <p className="gcal-modal-when">
                        {bookingWhen(editing.startsAt, Number(editing.durationMinutes) || 30)}
                      </p>
                      {editing.status ? <p className="gcal-modal-meta">{editing.status}</p> : null}
                      <DateTimePicker
                        value={editing.startsAt}
                        onChange={(value) => setEditing({ ...editing, startsAt: value })}
                      />
                    </div>
                  </div>
                  <div className="gcal-modal-row">
                    <FontAwesomeIcon icon={faUser} />
                    <CustomerPicker
                      value={editing.customerId}
                      customers={customers.data || []}
                      onChange={(value) => setEditing({ ...editing, customerId: value })}
                    />
                  </div>
                  <div className="gcal-modal-row">
                    <FontAwesomeIcon icon={faScissors} />
                    <FormSelectWithSearch
                      name="serviceId"
                      placeholder="Add service"
                      value={editing.serviceId}
                      onChange={(value) => {
                        const service = (services.data || []).find((row) => row.id === value)
                        setEditing({
                          ...editing,
                          serviceId: value,
                          durationMinutes:
                            service?.durationMinutes || editing.durationMinutes || 30,
                        })
                      }}
                      options={(services.data || []).map((row) => ({
                        value: row.id,
                        label: row.name,
                      }))}
                    />
                  </div>
                  <div className="gcal-modal-row">
                    <FontAwesomeIcon icon={faUserTie} />
                    <FormSelectWithSearch
                      name="staffId"
                      placeholder="Add staff"
                      value={editing.staffId}
                      onChange={(value) => setEditing({ ...editing, staffId: value })}
                      options={(staff.data || [])
                        .filter(
                          (row) =>
                            (row.isBookable !== false && row.isBookable !== 0) ||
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
                        onChange={(event) => setEditing({ ...editing, notes: event.target.value })}
                        placeholder="Add note"
                      />
                    </label>
                  </div>
                  {formError ? <p className="gcal-modal-error">{formError}</p> : null}
                  <div className="gcal-modal-actions">
                    <div className="gcal-modal-secondary">
                      {editing.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await cancel.mutateAsync(editing.id)
                            setEditing(null)
                            setMessage('Booking cancelled.')
                          }}
                        >
                          Cancel booking
                        </button>
                      ) : null}
                    </div>
                    <FormCancelButton onClick={() => setEditing(null)} />
                    <FormSubmitButton
                      mode={editing.id ? 'edit' : 'create'}
                      resourceLabel="booking"
                      isPending={save.isPending}
                    />
                  </div>
                </form>
              </div>,
              document.body
            )
          : null}

        <div className="gcal-body">
          <aside className="gcal-side">
            <button type="button" className="gcal-create" onClick={() => openBooking()}>
              <span>+</span>
              Create
            </button>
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
                    member.isBookable !== false &&
                    member.isBookable !== 0 &&
                    member.isActive !== false &&
                    member.isActive !== 0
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
          </aside>

          <div className="quikly-calendar gcal-main">
            {query.isLoading ? <p className="gcal-loading">Loading bookings...</p> : null}
            {view === 'day' || view === 'week' ? (
              <StaffSchedule
                days={scheduleDays}
                staff={staffResources}
                events={events}
                scrollToTime={scrollToTime}
                onAdd={(startsAt, staffId) => openBooking(undefined, startsAt, staffId)}
                onOpen={(appointment) => openBooking(appointment)}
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
                view={view}
                views={['month', 'week', 'day', 'agenda']}
                onNavigate={setDate}
                onView={setView}
                toolbar={false}
                selectable
                popup
                step={30}
                timeslots={2}
                formats={{
                  timeGutterFormat: (value: Date) => dayjs(value).format('h A'),
                  weekdayFormat: (value: Date) => dayjs(value).format('ddd').toUpperCase(),
                }}
                components={{
                  week: { header: DayHeader },
                  day: { header: DayHeader },
                  event: BookingEvent,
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
