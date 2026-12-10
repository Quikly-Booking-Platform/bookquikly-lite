import StaffLayout from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import { usePayments } from './payments/_hooks'

export default function PaymentsPage() {
  const query = usePayments()
  return (
    <StaffLayout>
      <h1 className="mb-4 text-2xl font-semibold">Payments</h1>
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No payments yet"
        columns={[
          { key: 'method', label: 'Method', render: (row) => row.method },
          { key: 'status', label: 'Status', render: (row) => row.status },
          { key: 'amount', label: 'Amount', align: 'right', render: (row) => Number(row.amount).toFixed(2) },
        ]}
      />
    </StaffLayout>
  )
}
