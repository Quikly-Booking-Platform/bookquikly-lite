import { useMemo, useState } from 'react'
import { Link } from '@inertiajs/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import StaffLayout from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import { useStaffList } from './staff/_hooks'

function roleLabel(role: string) {
  return role === 'owner' ? 'Owner' : 'Team member'
}

function manageLink(row: { id: string; fullName: string }) {
  return (
    <div className="flex justify-end gap-2">
      <Link
        href={`/staff/staff/${row.id}`}
        title="Manage"
        aria-label={`Manage ${row.fullName}`}
        className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
      >
        Manage
      </Link>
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
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Staff</h1>
        <Link
          href="/staff/staff/new"
          className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white"
        >
          Add staff
        </Link>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <label className="relative block max-w-sm">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
            />
            <input
              className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm"
              placeholder="Search staff"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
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
      </div>
    </StaffLayout>
  )
}
