import { useMemo, useState } from 'react'
import StaffLayout, { ArchiveButton, ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import { ResourceListHeader, ResourceListPanel } from '~/components/ResourcePages'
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
        <ManageButton label={row.name} href={`/staff/services/${row.id}`} />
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
      <ResourceListHeader title="Services" addHref="/staff/services/new" addLabel="Add service" />
      <ResourceListPanel search={search} onSearch={setSearch} placeholder="Search services">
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
      </ResourceListPanel>
    </StaffLayout>
  )
}
