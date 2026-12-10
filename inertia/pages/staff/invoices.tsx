import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import StaffLayout, { ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormInputNumber from '~/ui/forms/FormInputNumber'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { api } from '~/lib/api'
import { useCreateInvoice, useInvoices, useMarkPaid, useRecordPayment } from './invoices/_hooks'

export default function InvoicesPage() {
  const query = useInvoices()
  const create = useCreateInvoice()
  const markPaid = useMarkPaid()
  const pay = useRecordPayment()
  const customers = useQuery({ queryKey: ['customers'], queryFn: () => api<any[]>('/staff/api/customers') })
  const integrations = useQuery({ queryKey: ['integrations'], queryFn: () => api<any>('/staff/api/integrations') })
  const [open, setOpen] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unitPrice, setUnitPrice] = useState('0')
  const [taxRate, setTaxRate] = useState('0')
  const [paying, setPaying] = useState<any>(null)
  const [method, setMethod] = useState('cash')

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Billing</h1>
        <button type="button" className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white" onClick={() => setOpen(true)}>New invoice</button>
      </div>
      {open ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            await create.mutateAsync({
              customerId: customerId || null,
              lines: [{ description, quantity: Number(quantity), unitPrice: Number(unitPrice), taxRate: Number(taxRate) }],
            })
            setOpen(false)
          }}
        >
          <FormSelectWithSearch name="customerId" label="Customer" value={customerId} onChange={setCustomerId} clearable options={(customers.data || []).map((row) => ({ value: row.id, label: row.fullName }))} />
          <FormInput label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <FormInputNumber label="Quantity" allowDecimal value={quantity} onChange={setQuantity} />
          <FormInputNumber label="Unit price" allowDecimal value={unitPrice} onChange={setUnitPrice} />
          <FormInputNumber label="Tax rate" allowDecimal value={taxRate} onChange={setTaxRate} />
          <ThemedFormActionButtons mode="create" resourceLabel="invoice" isPending={create.isPending} onCancel={() => setOpen(false)} />
        </form>
      ) : null}
      {paying ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4"
          onSubmit={async (event) => {
            event.preventDefault()
            if (method === 'stripe') {
              const intent = await api<any>(`/staff/api/invoices/${paying.id}/stripe-intent`, { method: 'POST', body: '{}' })
              await pay.mutateAsync({ invoiceId: paying.id, method: 'stripe', amount: Number(paying.total), stripePaymentIntentId: intent.paymentIntentId })
            } else {
              await pay.mutateAsync({ invoiceId: paying.id, method, amount: Number(paying.total) })
            }
            setPaying(null)
          }}
        >
          <FormSelectWithSearch
            name="method"
            label="Payment method"
            value={method}
            onChange={setMethod}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'bank_transfer', label: 'Bank transfer' },
              ...(integrations.data?.stripeEnabled ? [{ value: 'stripe', label: 'Card' }] : []),
            ]}
          />
          <ThemedFormActionButtons mode="create" resourceLabel="payment" isPending={pay.isPending} onCancel={() => setPaying(null)} />
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No invoices yet"
        columns={[
          { key: 'number', label: 'Invoice', render: (row) => row.number },
          { key: 'status', label: 'Status', render: (row) => row.status },
          { key: 'total', label: 'Total', align: 'right', render: (row) => Number(row.total).toFixed(2) },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-2">
                <ManageButton label={row.number} onClick={() => setPaying(row)} />
                {row.status !== 'paid' ? (
                  <button type="button" className="h-9 rounded-md border px-3 text-sm" onClick={() => markPaid.mutate(row.id)}>Mark paid</button>
                ) : null}
              </div>
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
