import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import StaffLayout, { ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { api } from '~/lib/api'
import { useAppointments, useCancelAppointment, useInvoiceAppointment, useSaveAppointment } from './calendar/_hooks'

export default function CalendarPage() {
  const query = useAppointments()
  const save = useSaveAppointment()
  const cancel = useCancelAppointment()
  const invoice = useInvoiceAppointment()
  const customers = useQuery({ queryKey: ['customers'], queryFn: () => api<any[]>('/staff/api/customers') })
  const services = useQuery({ queryKey: ['services'], queryFn: () => api<any[]>('/staff/api/services') })
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api<any[]>('/staff/api/staff') })
  const [editing, setEditing] = useState<any>(null)

  const nameOf = (rows: any[] | undefined, id: string, key: string) => rows?.find((row) => row.id === id)?.[key] || id

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Calendar</h1>
        <button type="button" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => setEditing({ staffId: '', customerId: '', serviceId: '', startsAt: '', notes: '', status: 'booked' })}>
          New booking
        </button>
      </div>
      {editing ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            await save.mutateAsync({ ...editing, startsAt: new Date(editing.startsAt).toISOString() })
            setEditing(null)
          }}
        >
          <FormSelectWithSearch name="customerId" label="Customer" value={editing.customerId} onChange={(value) => setEditing({ ...editing, customerId: value })} options={(customers.data || []).map((row) => ({ value: row.id, label: row.fullName }))} />
          <FormSelectWithSearch name="serviceId" label="Service" value={editing.serviceId} onChange={(value) => setEditing({ ...editing, serviceId: value })} options={(services.data || []).map((row) => ({ value: row.id, label: row.name }))} />
          <FormSelectWithSearch name="staffId" label="Staff" value={editing.staffId} onChange={(value) => setEditing({ ...editing, staffId: value })} options={(staff.data || []).map((row) => ({ value: row.id, label: row.fullName }))} />
          <FormInput label="Starts at" type="text" placeholder="2026-12-11T10:00" value={editing.startsAt} onChange={(e) => setEditing({ ...editing, startsAt: e.target.value })} />
          <FormInput label="Notes" value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
          <ThemedFormActionButtons mode={editing.id ? 'edit' : 'create'} resourceLabel="booking" isPending={save.isPending} onCancel={() => setEditing(null)} />
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No bookings yet"
        columns={[
          { key: 'when', label: 'When', render: (row) => row.startsAt },
          { key: 'customer', label: 'Customer', render: (row) => nameOf(customers.data, row.customerId, 'fullName') },
          { key: 'service', label: 'Service', render: (row) => nameOf(services.data, row.serviceId, 'name') },
          { key: 'status', label: 'Status', render: (row) => row.status },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-2">
                <ManageButton label="booking" onClick={() => setEditing({ ...row, startsAt: row.startsAt.slice(0, 16) })} />
                <button type="button" className="h-9 rounded-md border px-3 text-sm" onClick={() => invoice.mutate(row.id)}>Invoice</button>
                <button type="button" className="h-9 rounded-md border px-3 text-sm" onClick={() => cancel.mutate(row.id)}>Cancel</button>
              </div>
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
