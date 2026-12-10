import { useState } from 'react'
import StaffLayout, { ArchiveButton, ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import { toast, toastError } from '~/ui/components/Toast'
import { useArchiveCustomer, useCustomers, useSaveCustomer } from './customers/_hooks'

export default function CustomersPage() {
  const query = useCustomers()
  const save = useSaveCustomer()
  const archive = useArchiveCustomer()
  const [editing, setEditing] = useState<any>(null)

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Customers</h1>
        <button
          type="button"
          className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white"
          onClick={() => setEditing({ fullName: '', email: '', phone: '', notes: '' })}
        >
          Add customer
        </button>
      </div>
      {editing ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            try {
              await save.mutateAsync(editing)
              toast.success(editing.id ? 'Customer updated.' : 'Customer created.')
              setEditing(null)
            } catch (error) {
              toastError(error, 'Could not save customer.')
            }
          }}
        >
          <FormInput
            label="Name"
            value={editing.fullName}
            onChange={(e) => setEditing({ ...editing, fullName: e.target.value })}
          />
          <FormInput
            label="Email"
            type="email"
            value={editing.email || ''}
            onChange={(e) => setEditing({ ...editing, email: e.target.value })}
          />
          <FormInput
            label="Phone"
            value={editing.phone || ''}
            onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
          />
          <FormInput
            label="Notes"
            value={editing.notes || ''}
            onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
          />
          <div className="md:col-span-2">
            <FormActionBar
              mode={editing.id ? 'edit' : 'create'}
              resourceLabel="customer"
              isPending={save.isPending}
              onCancel={() => setEditing(null)}
            />
          </div>
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No customers yet"
        columns={[
          {
            key: 'name',
            label: 'Name',
            sortValue: (row) => row.fullName,
            render: (row) => row.fullName,
          },
          {
            key: 'email',
            label: 'Email',
            sortValue: (row) => row.email || '',
            render: (row) => row.email || '',
          },
          {
            key: 'phone',
            label: 'Phone',
            sortValue: (row) => row.phone || '',
            render: (row) => row.phone || '',
          },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-2">
                <ManageButton label={row.fullName} onClick={() => setEditing(row)} />
                <ArchiveButton
                  label={row.fullName}
                  onClick={() => {
                    void archive
                      .mutateAsync(row.id)
                      .then(() => toast.success('Customer archived.'))
                      .catch((error) => toastError(error, 'Could not archive customer.'))
                  }}
                />
              </div>
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
