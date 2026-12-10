import { useState } from 'react'
import StaffLayout from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormInputNumber from '~/ui/forms/FormInputNumber'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { useCreateTax, useTaxes } from './taxes/_hooks'

export default function TaxesPage() {
  const query = useTaxes()
  const create = useCreateTax()
  const [name, setName] = useState('')
  const [rate, setRate] = useState('15')

  return (
    <StaffLayout>
      <h1 className="mb-4 text-2xl font-semibold">Taxes</h1>
      <form
        className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault()
          await create.mutateAsync({ name, rate: Number(rate), isDefault: false })
          setName('')
        }}
      >
        <FormInput label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <FormInputNumber label="Rate" allowDecimal value={rate} onChange={setRate} />
        <ThemedFormActionButtons mode="create" resourceLabel="tax" isPending={create.isPending} />
      </form>
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No taxes yet"
        columns={[
          { key: 'name', label: 'Name', render: (row) => row.name },
          { key: 'rate', label: 'Rate', render: (row) => `${row.rate}%` },
          { key: 'default', label: 'Default', render: (row) => (row.isDefault ? 'Yes' : 'No') },
        ]}
      />
    </StaffLayout>
  )
}
