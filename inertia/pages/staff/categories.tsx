import { useState } from 'react'
import StaffLayout, { ArchiveButton, ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import Switch from '~/ui/components/Switch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { useArchiveCategory, useCategories, useSaveCategory } from './categories/_hooks'

export default function CategoriesPage() {
  const query = useCategories()
  const save = useSaveCategory()
  const archive = useArchiveCategory()
  const [editing, setEditing] = useState<{ id?: string; name: string; isActive: boolean } | null>(null)

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Categories</h1>
        <button type="button" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => setEditing({ name: '', isActive: true })}>
          Add category
        </button>
      </div>
      {editing ? (
        <form
          className="mb-4 space-y-3 rounded-xl border border-gray-200 bg-white p-4"
          onSubmit={async (event) => {
            event.preventDefault()
            await save.mutateAsync(editing)
            setEditing(null)
          }}
        >
          <FormInput label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          <label className="flex items-center">
            <Switch id="categoryActive" checked={editing.isActive} onChange={(checked) => setEditing({ ...editing, isActive: checked })} />
            <span className="ml-2">Active</span>
          </label>
          <ThemedFormActionButtons mode={editing.id ? 'edit' : 'create'} resourceLabel="category" isPending={save.isPending} onCancel={() => setEditing(null)} />
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No categories yet"
        columns={[
          { key: 'name', label: 'Name', render: (row) => row.name },
          { key: 'active', label: 'Active', render: (row) => (row.isActive ? 'Yes' : 'No') },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-2">
                <ManageButton label={row.name} onClick={() => setEditing({ id: row.id, name: row.name, isActive: Boolean(row.isActive) })} />
                <ArchiveButton label={row.name} onClick={() => archive.mutate(row.id)} />
              </div>
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
