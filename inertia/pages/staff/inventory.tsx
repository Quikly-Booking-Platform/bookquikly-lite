import { useState } from 'react'
import StaffLayout from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormInputNumber from '~/ui/forms/FormInputNumber'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import { useAdjustStock, useInventory } from './inventory/_hooks'

export default function InventoryPage() {
  const query = useInventory()
  const adjust = useAdjustStock()
  const [productId, setProductId] = useState('')
  const [quantityDelta, setQuantityDelta] = useState('1')
  const [reason, setReason] = useState('Stock input')

  return (
    <StaffLayout>
      <h1 className="mb-4 text-2xl font-semibold">Inventory</h1>
      <form
        className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-3"
        onSubmit={async (event) => {
          event.preventDefault()
          await adjust.mutateAsync({ productId, quantityDelta: Number(quantityDelta), reason })
        }}
      >
        <FormSelectWithSearch
          name="productId"
          label="Product"
          value={productId}
          onChange={setProductId}
          options={(query.data?.products || []).map((item) => ({ value: item.id, label: item.name }))}
        />
        <FormInputNumber label="Quantity change" value={quantityDelta} onChange={setQuantityDelta} />
        <FormInput label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="submit" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white">Update stock</button>
      </form>
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data?.products || []}
        rowKey={(row) => row.id}
        emptyTitle="No products yet"
        columns={[
          { key: 'name', label: 'Product', render: (row) => row.name },
          { key: 'stock', label: 'On hand', align: 'right', render: (row) => row.stockQuantity },
        ]}
      />
    </StaffLayout>
  )
}
