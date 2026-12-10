import { useMemo, useState } from 'react'
import StaffLayout, { ArchiveButton, ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import { ResourceListHeader, ResourceListPanel } from '~/components/ResourcePages'
import { toast, toastError } from '~/ui/components/Toast'
import { useArchiveCustomer, useCustomers } from './customers/_hooks'

export default function CustomersPage() {
  const query = useCustomers()
  const archive = useArchiveCustomer()
  const [search, setSearch] = useState('')
  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const customers = query.data || []
    if (!keyword) return customers
    return customers.filter(
      (row) =>
        row.fullName.toLowerCase().includes(keyword) ||
        (row.email || '').toLowerCase().includes(keyword) ||
        (row.phone || '').toLowerCase().includes(keyword)
    )
  }, [query.data, search])

  function actions(row: { id: string; fullName: string }) {
    return (
      <div className="flex justify-end gap-2">
        <ManageButton label={row.fullName} href={`/staff/customers/${row.id}`} />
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
    )
  }

  return (
    <StaffLayout>
      <ResourceListHeader
        title="Customers"
        addHref="/staff/customers/new"
        addLabel="Add customer"
      />
      <ResourceListPanel search={search} onSearch={setSearch} placeholder="Search customers">
        <ReportTable
          isLoading={query.isLoading}
          rows={rows}
          rowKey={(row) => row.id}
          emptyTitle={search.trim() ? 'No customers found' : 'No customers yet'}
          emptyDescription={search.trim() ? 'Try a different search.' : undefined}
          renderMobileCard={(row) => (
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-gray-900">{row.fullName}</p>
                <p className="text-sm text-gray-600">{row.email || ''}</p>
                <p className="text-sm text-gray-500">{row.phone || ''}</p>
              </div>
              {actions(row)}
            </div>
          )}
          columns={[
            {
              key: 'name',
              label: 'Name',
              sortValue: (row) => row.fullName,
              render: (row) => <span className="font-semibold">{row.fullName}</span>,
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
              render: (row) => actions(row),
            },
          ]}
        />
      </ResourceListPanel>
    </StaffLayout>
  )
}
