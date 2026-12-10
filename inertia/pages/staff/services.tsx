import { useMemo, useState } from 'react'
import { Link } from '@inertiajs/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import StaffLayout, { ArchiveButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import { formatCountryPrice } from '~/lib/countries'
import { useBusiness } from './settings/_hooks'
import { useArchiveService, useServices } from './services/_hooks'
import { toast, toastError } from '~/ui/components/Toast'

export default function ServicesPage() {
  const query = useServices()
  const archive = useArchiveService()
  const business = useBusiness()
  const [search, setSearch] = useState('')
  const countryIso2 = business.data?.business.countryIso2
  const currency = business.data?.business.currency
  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const services = query.data || []
    if (!keyword) return services
    return services.filter((row) => row.name.toLowerCase().includes(keyword))
  }, [query.data, search])

  function actions(row: { id: string; name: string }) {
    return (
      <div className="flex justify-end gap-2">
        <Link
          href={`/staff/services/${row.id}`}
          title="Manage"
          aria-label={`Manage ${row.name}`}
          className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          Manage
        </Link>
        <ArchiveButton
          label={row.name}
          onClick={() => {
            void archive
              .mutateAsync(row.id)
              .then(() => toast.success('Service archived.'))
              .catch((error) => toastError(error, 'Could not archive service.'))
          }}
        />
      </div>
    )
  }

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Services</h1>
        <Link
          href="/staff/services/new"
          className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white"
        >
          Add service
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
              placeholder="Search services"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        <ReportTable
          isLoading={query.isLoading}
          rows={rows}
          rowKey={(row) => row.id}
          emptyTitle={search.trim() ? 'No services found' : 'No services yet'}
          emptyDescription={search.trim() ? 'Try a different search.' : undefined}
          renderMobileCard={(row) => (
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-gray-900">{row.name}</p>
                <p className="text-sm text-gray-600">
                  {formatCountryPrice(Number(row.price), countryIso2, currency)}
                </p>
                <p className="text-sm text-gray-500">{row.durationMinutes} mins</p>
              </div>
              {actions(row)}
            </div>
          )}
          columns={[
            {
              key: 'name',
              label: 'Name',
              sortValue: (row) => row.name,
              render: (row) => <span className="font-semibold">{row.name}</span>,
            },
            {
              key: 'duration',
              label: 'Minutes',
              sortValue: (row) => Number(row.durationMinutes),
              render: (row) => row.durationMinutes,
            },
            {
              key: 'price',
              label: 'Price',
              align: 'right',
              sortValue: (row) => Number(row.price),
              render: (row) => formatCountryPrice(Number(row.price), countryIso2, currency),
            },
            {
              key: 'actions',
              label: '',
              align: 'right',
              render: (row) => actions(row),
            },
          ]}
        />
      </div>
    </StaffLayout>
  )
}
