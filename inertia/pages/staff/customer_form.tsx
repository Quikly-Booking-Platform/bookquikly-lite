import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { ResourceFormCard, ResourceFormShell } from '~/components/ResourcePages'
import FormInput from '~/ui/forms/FormInput'
import RichTextEditor from '~/ui/forms/rich-text/Editor'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import { toast, toastError } from '~/ui/components/Toast'
import { useCustomers, useSaveCustomer } from './customers/_hooks'

const emptyCustomer = {
  fullName: '',
  email: '',
  phone: '',
  notes: '',
}

export default function CustomerFormPage({ customerId }: { customerId: string | null }) {
  const query = useCustomers()
  const save = useSaveCustomer()
  const [editing, setEditing] = useState<any>(customerId ? null : { ...emptyCustomer })
  const missing =
    Boolean(customerId) &&
    !query.isLoading &&
    !(query.data || []).some((row) => row.id === customerId)

  useEffect(() => {
    if (!customerId || !query.data) return
    const row = query.data.find((item) => item.id === customerId)
    if (!row) return
    setEditing({
      fullName: row.fullName,
      email: row.email || '',
      phone: row.phone || '',
      notes: row.notes || '',
    })
  }, [customerId, query.data])

  const actions = (
    <FormActionBar
      mode={customerId ? 'edit' : 'create'}
      resourceLabel="customer"
      isPending={save.isPending}
      backHref="/staff/customers"
      onCancel={() => router.visit('/staff/customers')}
    />
  )

  return (
    <ResourceFormShell
      title={customerId ? 'Edit customer' : 'Add customer'}
      missing={missing}
      missingMessage="This customer could not be found."
      loading={!editing}
      loadingMessage="Loading customer..."
      backHref="/staff/customers"
      resourceLabel="customer"
    >
      <form
        onSubmit={async (event) => {
          event.preventDefault()
          if (!String(editing.fullName || '').trim()) {
            toast.error('Enter a customer name.')
            return
          }
          try {
            await save.mutateAsync({
              id: customerId || undefined,
              fullName: String(editing.fullName).trim(),
              email: String(editing.email || '').trim() || null,
              phone: String(editing.phone || '').trim() || null,
              notes: String(editing.notes || '').trim() || null,
            })
            toast.success(customerId ? 'Customer updated.' : 'Customer created.')
            router.visit('/staff/customers')
          } catch (caught) {
            toastError(caught, 'Could not save customer.')
          }
        }}
      >
        <div className="mb-4">{actions}</div>
        <ResourceFormCard>
          <div className="grid gap-4 md:grid-cols-2">
            <FormInput
              label="Name"
              value={editing.fullName}
              onChange={(event) => setEditing({ ...editing, fullName: event.target.value })}
            />
            <FormInput
              label="Email"
              type="email"
              value={editing.email || ''}
              onChange={(event) => setEditing({ ...editing, email: event.target.value })}
            />
            <FormInput
              label="Phone"
              value={editing.phone || ''}
              onChange={(event) => setEditing({ ...editing, phone: event.target.value })}
            />
          </div>
          <div className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Notes</span>
            <RichTextEditor
              key={customerId || 'new'}
              value={editing.notes || ''}
              onChange={(notes) => setEditing((current: any) => ({ ...current, notes }))}
              placeholder="Add customer notes"
              minHeight={150}
            />
          </div>
        </ResourceFormCard>
        <div className="mt-4">{actions}</div>
      </form>
    </ResourceFormShell>
  )
}
