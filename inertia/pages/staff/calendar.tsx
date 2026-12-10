import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar, dayjsLocalizer, type View } from 'react-big-calendar'
import Select from 'react-select'
import dayjs from 'dayjs'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import StaffLayout from '~/layouts/StaffLayout'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { api } from '~/lib/api'
import { useBusiness } from './settings/_hooks'
import { useAppointments, useCancelAppointment, useInvoiceAppointment, useSaveAppointment } from './calendar/_hooks'
import type { z } from 'zod'
import type { AppointmentSchema } from './calendar/_types'

type Appointment = z.infer<typeof AppointmentSchema>

type CalendarEvent = {
  id: string
  title: string
  start: Date
  end: Date
  resource: Appointment
}

const localizer = dayjsLocalizer(dayjs)
const viewOptions: { value: View; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'agenda', label: 'Agenda' },
]
const staffColors = ['#111827', '#374151', '#4b5563', '#6b7280', '#9ca3af', '#1f2937', '#d1d5db']
const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function toLocalInput(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value.slice(0, 16) : ''
  }
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function sameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate()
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
    const start = new Date(date)
    start.setDate(date.getDate() - date.getDay())
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    if (start.getMonth() === end.getMonth()) return dayjs(start).format('MMMM YYYY')
    if (start.getFullYear() === end.getFullYear()) return `${dayjs(start).format('MMM')} – ${dayjs(end).format('MMM YYYY')}`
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
  const invoice = useInvoiceAppointment()
  const customers = useQuery({ queryKey: ['customers'], queryFn: () => api<any[]>('/staff/api/customers') })
  const services = useQuery({ queryKey: ['services'], queryFn: () => api<any[]>('/staff/api/services') })
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api<any[]>('/staff/api/staff') })
  const businessQuery = useBusiness()
  const [editing, setEditing] = useState<any>(null)
  const [date, setDate] = useState(new Date())
  const [view, setView] = useState<View>('week')
  const [message, setMessage] = useState('')
  const [miniMonth, setMiniMonth] = useState(() => startOfMonth(new Date()))
  const [hiddenStaff, setHiddenStaff] = useState<string[]>([])

  const nameOf = (rows: any[] | undefined, id: string, key: string) => rows?.find((row) => row.id === id)?.[key] || id

  useEffect(() => {
    setMiniMonth(startOfMonth(date))
  }, [date])

  const events = useMemo<CalendarEvent[]>(() => {
    return (query.data || [])
      .filter((appointment) => !hiddenStaff.includes(appointment.staffId))
      .map((appointment) => {
        const start = new Date(appointment.startsAt)
        const end = new Date(start.getTime() + Math.max(appointment.durationMinutes || 30, 1) * 60_000)
        const customer = nameOf(customers.data, appointment.customerId, 'fullName')
        const service = nameOf(services.data, appointment.serviceId, 'name')
        return {
          id: appointment.id,
          title: `${customer} · ${service}`,
          start,
          end,
          resource: appointment,
        }
      })
  }, [query.data, customers.data, services.data, hiddenStaff])

  function openBooking(appointment?: Appointment, startsAt?: Date) {
    setMessage('')
    if (appointment) {
      setEditing({ ...appointment, startsAt: toLocalInput(appointment.startsAt) })
      return
    }
    setEditing({
      staffId: '',
      customerId: '',
      serviceId: '',
      startsAt: toLocalInput(startsAt || new Date()),
      notes: '',
      status: 'booked',
    })
  }

  function toggleStaff(id: string) {
    setHiddenStaff((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const today = new Date()
  const cells = monthCells(miniMonth)
  const scrollToTime = useMemo(() => {
    const hours = businessQuery.data?.hours || []
    const openHours = hours.filter((hour) => !hour.isClosed)
    const dayHours = openHours.find((hour) => Number(hour.weekday) === date.getDay())
    const opensAt = view === 'day' && dayHours ? dayHours.opensAt : openHours.map((hour) => hour.opensAt).sort()[0]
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
            <button type="button" aria-label="Previous" onClick={() => setDate((current) => shiftDate(current, view, -1))}>
              ‹
            </button>
            <button type="button" aria-label="Next" onClick={() => setDate((current) => shiftDate(current, view, 1))}>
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
        {editing ? (
          <form
            className="mb-3 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
            onSubmit={async (event) => {
              event.preventDefault()
              setMessage('')
              try {
                await save.mutateAsync({ ...editing, startsAt: new Date(editing.startsAt).toISOString() })
                setEditing(null)
                setMessage('Booking saved.')
              } catch (error) {
                setMessage(error instanceof Error ? error.message : 'Could not save booking.')
              }
            }}
          >
            <FormSelectWithSearch name="customerId" label="Customer" value={editing.customerId} onChange={(value) => setEditing({ ...editing, customerId: value })} options={(customers.data || []).map((row) => ({ value: row.id, label: row.fullName }))} />
            <FormSelectWithSearch name="serviceId" label="Service" value={editing.serviceId} onChange={(value) => setEditing({ ...editing, serviceId: value })} options={(services.data || []).map((row) => ({ value: row.id, label: row.name }))} />
            <FormSelectWithSearch name="staffId" label="Staff" value={editing.staffId} onChange={(value) => setEditing({ ...editing, staffId: value })} options={(staff.data || []).map((row) => ({ value: row.id, label: row.fullName }))} />
            <FormInput label="Starts at" type="datetime-local" value={editing.startsAt} onChange={(e) => setEditing({ ...editing, startsAt: e.target.value })} />
            <FormInput label="Notes" value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
            <div className="flex flex-wrap items-center gap-2 md:col-span-2">
              <ThemedFormActionButtons mode={editing.id ? 'edit' : 'create'} resourceLabel="booking" isPending={save.isPending} onCancel={() => setEditing(null)} />
              {editing.id ? (
                <>
                  <button
                    type="button"
                    className="h-9 rounded-md border px-3 text-sm"
                    onClick={async () => {
                      await invoice.mutateAsync(editing.id)
                      setMessage('Invoice created.')
                    }}
                  >
                    Invoice
                  </button>
                  <button
                    type="button"
                    className="h-9 rounded-md border px-3 text-sm"
                    onClick={async () => {
                      await cancel.mutateAsync(editing.id)
                      setEditing(null)
                      setMessage('Booking cancelled.')
                    }}
                  >
                    Cancel booking
                  </button>
                </>
              ) : null}
            </div>
          </form>
        ) : null}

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
                    onClick={() => setMiniMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => setMiniMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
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
              {(staff.data || []).map((member, index) => {
                const visible = !hiddenStaff.includes(member.id)
                const color = staffColors[index % staffColors.length]
                return (
                  <label key={member.id}>
                    <input type="checkbox" checked={visible} onChange={() => toggleStaff(member.id)} />
                    <span className="gcal-staff-dot" style={{ background: color }} />
                    {member.fullName}
                  </label>
                )
              })}
            </div>
          </aside>

          <div className="quikly-calendar gcal-main">
            {query.isLoading ? <p className="gcal-loading">Loading bookings...</p> : null}
            <Calendar
              key={`calendar-${view}-${date.toDateString()}-${scrollToTime.getHours()}-${scrollToTime.getMinutes()}`}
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
              onSelectSlot={(slot) => openBooking(undefined, slot.start)}
              onSelectEvent={(event) => openBooking(event.resource)}
              eventPropGetter={(event) => ({
                className: `gcal-status-${event.resource.status}`,
                style: { border: 'none' },
              })}
              style={{ height: 'calc(100vh - 120px)', minHeight: 640 }}
            />
          </div>
        </div>
      </div>
    </StaffLayout>
  )
}
