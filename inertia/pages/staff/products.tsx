import { useState } from 'react'
import StaffLayout, { ArchiveButton, ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormInputNumber from '~/ui/forms/FormInputNumber'
import Switch from '~/ui/components/Switch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { useArchiveProduct, useProducts, useSaveProduct } from './products/_hooks'

export default function ProductsPage() {
  const query = useProducts()
  const save = useSaveProduct()
  const archive = useArchiveProduct()
  const [editing, setEditing] = useState<any>(null)

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <button type="button" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => setEditing({ name: '', sku: '', price: '0', taxRate: '0', stockQuantity: '0', isActive: true })}>
          Add product
        </button>
      </div>
      {editing ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            await save.mutateAsync({
              ...editing,
              price: Number(editing.price),
              taxRate: Number(editing.taxRate),
              stockQuantity: Number(editing.stockQuantity),
            })
            setEditing(null)
          }}
        >
          <FormInput label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          <FormInput label="SKU" value={editing.sku || ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} />
          <FormInputNumber label="Price" allowDecimal value={String(editing.price)} onChange={(value) => setEditing({ ...editing, price: value })} />
          <FormInputNumber label="Tax rate" allowDecimal value={String(editing.taxRate)} onChange={(value) => setEditing({ ...editing, taxRate: value })} />
          {!editing.id ? (
            <FormInputNumber label="Stock" value={String(editing.stockQuantity)} onChange={(value) => setEditing({ ...editing, stockQuantity: value })} />
          ) : null}
          <label className="flex items-center">
            <Switch id="productActive" checked={!!editing.isActive} onChange={(checked) => setEditing({ ...editing, isActive: checked })} />
            <span className="ml-2">Active</span>
          </label>
          <ThemedFormActionButtons mode={editing.id ? 'edit' : 'create'} resourceLabel="product" isPending={save.isPending} onCancel={() => setEditing(null)} />
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No products yet"
        columns={[
          { key: 'name', label: 'Name', render: (row) => row.name },
          { key: 'stock', label: 'Stock', render: (row) => row.stockQuantity },
          { key: 'price', label: 'Price', align: 'right', render: (row) => Number(row.price).toFixed(2) },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-2">
                <ManageButton label={row.name} onClick={() => setEditing({ ...row, price: String(row.price), taxRate: String(row.taxRate), stockQuantity: String(row.stockQuantity), isActive: Boolean(row.isActive) })} />
                <ArchiveButton label={row.name} onClick={() => archive.mutate(row.id)} />
              </div>
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
