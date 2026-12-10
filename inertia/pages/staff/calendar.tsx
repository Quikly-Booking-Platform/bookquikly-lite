import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar, dayjsLocalizer, type View } from 'react-big-calendar'
import dayjs from 'dayjs'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import StaffLayout from '~/layouts/StaffLayout'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { api } from '~/lib/api'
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

function toLocalInput(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value.slice(0, 16) : ''
  }
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function CalendarPage() {
  const query = useAppointments()
  const save = useSaveAppointment()
  const cancel = useCancelAppointment()
  const invoice = useInvoiceAppointment()
  const customers = useQuery({ queryKey: ['customers'], queryFn: () => api<any[]>('/staff/api/customers') })
  const services = useQuery({ queryKey: ['services'], queryFn: () => api<any[]>('/staff/api/services') })
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api<any[]>('/staff/api/staff') })
  const [editing, setEditing] = useState<any>(null)
  const [date, setDate] = useState(new Date())
  const [view, setView] = useState<View>('week')
  const [message, setMessage] = useState('')

  const nameOf = (rows: any[] | undefined, id: string, key: string) => rows?.find((row) => row.id === id)?.[key] || id

  const events = useMemo<CalendarEvent[]>(() => {
    return (query.data || []).map((appointment) => {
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
  }, [query.data, customers.data, services.data])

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

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Calendar</h1>
        <button type="button" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => openBooking()}>
          New booking
        </button>
      </div>
      {message ? <p className="mb-3 text-sm text-teal-800">{message}</p> : null}
      {editing ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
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
      {query.isLoading ? <p className="mb-3 text-sm text-gray-600">Loading bookings...</p> : null}
      <div className="quikly-calendar rounded-xl border bg-white p-3">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          date={date}
          view={view}
          views={['month', 'week', 'day', 'agenda']}
          onNavigate={setDate}
          onView={setView}
          selectable
          popup
          onSelectSlot={(slot) => openBooking(undefined, slot.start)}
          onSelectEvent={(event) => openBooking(event.resource)}
          eventPropGetter={(event) => {
            const status = event.resource.status
            const background = status === 'cancelled' ? '#9ca3af' : status === 'completed' ? '#047857' : status === 'no-show' ? '#b45309' : status === 'arrived' ? '#1d4ed8' : '#0f766e'
            return { style: { backgroundColor: background, border: 'none' } }
          }}
          style={{ height: 'calc(100vh - 180px)', minHeight: 640 }}
        />
      </div>
    </StaffLayout>
  )
}
