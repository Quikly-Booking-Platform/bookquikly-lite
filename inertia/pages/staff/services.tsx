import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import StaffLayout, { ArchiveButton, ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormInputNumber from '~/ui/forms/FormInputNumber'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import Switch from '~/ui/components/Switch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { api } from '~/lib/api'
import { useArchiveService, useSaveService, useServices } from './services/_hooks'

export default function ServicesPage() {
  const query = useServices()
  const categories = useQuery({ queryKey: ['categories'], queryFn: () => api<{ id: string; name: string }[]>('/staff/api/categories') })
  const save = useSaveService()
  const archive = useArchiveService()
  const [editing, setEditing] = useState<any>(null)

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Services</h1>
        <button type="button" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => setEditing({ name: '', categoryId: '', durationMinutes: '30', price: '0', taxRate: '0', isActive: true })}>
          Add service
        </button>
      </div>
      {editing ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            await save.mutateAsync({
              ...editing,
              categoryId: editing.categoryId || null,
              durationMinutes: Number(editing.durationMinutes),
              price: Number(editing.price),
              taxRate: Number(editing.taxRate),
            })
            setEditing(null)
          }}
        >
          <FormInput label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          <FormSelectWithSearch
            name="categoryId"
            label="Category"
            value={editing.categoryId || ''}
            onChange={(value) => setEditing({ ...editing, categoryId: value })}
            clearable
            options={(categories.data || []).map((item) => ({ value: item.id, label: item.name }))}
          />
          <FormInputNumber label="Duration minutes" value={String(editing.durationMinutes)} onChange={(value) => setEditing({ ...editing, durationMinutes: value })} />
          <FormInputNumber label="Price" allowDecimal value={String(editing.price)} onChange={(value) => setEditing({ ...editing, price: value })} />
          <FormInputNumber label="Tax rate" allowDecimal value={String(editing.taxRate)} onChange={(value) => setEditing({ ...editing, taxRate: value })} />
          <label className="flex items-center">
            <Switch id="serviceActive" checked={!!editing.isActive} onChange={(checked) => setEditing({ ...editing, isActive: checked })} />
            <span className="ml-2">Active</span>
          </label>
          <ThemedFormActionButtons mode={editing.id ? 'edit' : 'create'} resourceLabel="service" isPending={save.isPending} onCancel={() => setEditing(null)} />
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No services yet"
        columns={[
          { key: 'name', label: 'Name', render: (row) => row.name },
          { key: 'duration', label: 'Minutes', render: (row) => row.durationMinutes },
          { key: 'price', label: 'Price', align: 'right', render: (row) => Number(row.price).toFixed(2) },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-2">
                <ManageButton label={row.name} onClick={() => setEditing({ ...row, durationMinutes: String(row.durationMinutes), price: String(row.price), taxRate: String(row.taxRate), categoryId: row.categoryId || '', isActive: Boolean(row.isActive) })} />
                <ArchiveButton label={row.name} onClick={() => archive.mutate(row.id)} />
              </div>
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
