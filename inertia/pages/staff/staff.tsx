import { useMemo, useState } from 'react'
import StaffLayout, { ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import { ResourceListHeader, ResourceListPanel } from '~/components/ResourcePages'
import { useStaffList } from './staff/_hooks'

function roleLabel(role: string) {
  return role === 'owner' ? 'Owner' : 'Team member'
}

function manageLink(row: { id: string; fullName: string }) {
  return (
    <div className="flex justify-end gap-2">
      <ManageButton label={row.fullName} href={`/staff/staff/${row.id}`} />
    </div>
  )
}

export default function StaffPage() {
  const query = useStaffList()
  const [search, setSearch] = useState('')
  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const staff = query.data || []
    if (!keyword) return staff
    return staff.filter(
      (row) =>
        row.fullName.toLowerCase().includes(keyword) || row.email.toLowerCase().includes(keyword)
    )
  }, [query.data, search])

  return (
    <StaffLayout>
      <ResourceListHeader title="Staff" addHref="/staff/staff/new" addLabel="Add staff" />
      <ResourceListPanel search={search} onSearch={setSearch} placeholder="Search staff">
        <ReportTable
          isLoading={query.isLoading}
          rows={rows}
          rowKey={(row) => row.id}
          emptyTitle={search.trim() ? 'No staff found' : 'No staff yet'}
          emptyDescription={search.trim() ? 'Try a different search.' : undefined}
          renderMobileCard={(row) => (
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-gray-900">{row.fullName}</p>
                <p className="text-sm text-gray-600">{row.email}</p>
                <p className="text-sm text-gray-500">{roleLabel(row.role)}</p>
              </div>
              {manageLink(row)}
            </div>
          )}
          columns={[
            {
              key: 'name',
              label: 'Name',
              sortValue: (row) => row.fullName,
              render: (row) => (
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ background: `#${(row.color || '111827').replace('#', '')}` }}
                  />
                  {row.fullName}
                </span>
              ),
            },
            {
              key: 'email',
              label: 'Email',
              sortValue: (row) => row.email,
              render: (row) => row.email,
            },
            {
              key: 'role',
              label: 'Role',
              sortValue: (row) => roleLabel(row.role),
              render: (row) => roleLabel(row.role),
            },
            {
              key: 'actions',
              label: '',
              align: 'right',
              render: (row) => manageLink(row),
            },
          ]}
        />
      </ResourceListPanel>
    </StaffLayout>
  )
}
