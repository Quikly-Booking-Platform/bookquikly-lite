import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import StaffLayout from '~/layouts/StaffLayout'
import Switch from '~/ui/components/Switch'
import Tooltip from '~/ui/components/Tooltip'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import RichTextEditor from '~/ui/forms/rich-text/Editor'
import { useBusiness } from './settings/_hooks'
import { useSaveService, useServices } from './services/_hooks'

const emptyService = {
  name: '',
  description: '',
  durationMinutes: '',
  price: '',
  isActive: true,
  isPublic: true,
  introPriceEnabled: false,
  introPrice: '',
}

function money(currency: string, value: number) {
  return `${currency}${value.toFixed(2)}`
}

function isDecimalInput(value: string) {
  return value === '' || /^\d*\.?\d*$/.test(value)
}

function isDecimalValue(value: string) {
  return /^(?:\d+\.?\d*|\.\d+)$/.test(value.trim()) && Number.isFinite(Number(value))
}

function formFromService(row: any) {
  return {
    ...row,
    description: row.description || '',
    durationMinutes: String(row.durationMinutes),
    price: String(row.price),
    isActive: Boolean(row.isActive),
    isPublic: row.isPublic === undefined ? true : Boolean(row.isPublic),
    introPriceEnabled: Boolean(row.introPriceEnabled),
    introPrice: row.introPrice == null ? '' : String(row.introPrice),
  }
}

export default function ServiceFormPage({ serviceId }: { serviceId: string | null }) {
  const query = useServices()
  const save = useSaveService()
  const business = useBusiness()
  const [editing, setEditing] = useState<any>(serviceId ? null : { ...emptyService })
  const [error, setError] = useState('')
  const currency = business.data?.business.currency || ''
  const missing =
    Boolean(serviceId) &&
    !query.isLoading &&
    !(query.data || []).some((row) => row.id === serviceId)

  useEffect(() => {
    if (!serviceId || !query.data) return
    const row = query.data.find((item) => item.id === serviceId)
    if (row) setEditing(formFromService(row))
  }, [serviceId, query.data])

  const price = Number(editing?.price) || 0
  const serviceTotal = price
  const actions = (
    <FormActionBar
      mode={serviceId ? 'edit' : 'create'}
      resourceLabel="service"
      isPending={save.isPending}
      backHref="/staff/services"
      onCancel={() => router.visit('/staff/services')}
    />
  )

  return (
    <StaffLayout>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">{serviceId ? 'Edit service' : 'Add service'}</h1>
      </div>
      {missing ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">This service could not be found.</p>
          <FormActionBar
            mode="edit"
            resourceLabel="service"
            backHref="/staff/services"
            onCancel={() => router.visit('/staff/services')}
            showSubmit={false}
          />
        </div>
      ) : !editing ? (
        <p className="text-sm text-gray-600">Loading service...</p>
      ) : (
        <form
          onSubmit={async (event) => {
            event.preventDefault()
            setError('')
            if (!editing.name.trim() || !editing.durationMinutes || editing.price === '') {
              setError('Enter a name, duration, and price.')
              return
            }
            if (
              !isDecimalValue(String(editing.durationMinutes)) ||
              Number(editing.durationMinutes) <= 0
            ) {
              setError('Duration must be a decimal number greater than 0.')
              return
            }
            if (!isDecimalValue(String(editing.price)) || Number(editing.price) < 0) {
              setError('Price must be a decimal number.')
              return
            }
            if (
              editing.introPriceEnabled &&
              editing.introPrice !== '' &&
              (!isDecimalValue(String(editing.introPrice)) || Number(editing.introPrice) < 0)
            ) {
              setError('Introductory price must be a decimal number.')
              return
            }
            try {
              await save.mutateAsync({
                id: serviceId || undefined,
                name: editing.name.trim(),
                description: editing.description || null,
                durationMinutes: Number(editing.durationMinutes),
                price: Number(editing.price),
                isActive: Boolean(editing.isActive),
                isPublic: Boolean(editing.isPublic),
                introPriceEnabled: Boolean(editing.introPriceEnabled),
                introPrice: editing.introPriceEnabled ? Number(editing.introPrice) || 0 : null,
              })
              router.visit('/staff/services')
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : 'Could not save service.')
            }
          }}
        >
          <div className="mb-4">{actions}</div>
          <div className="mb-3 border-b border-gray-200">
            <span className="inline-block border-b-2 border-gray-900 px-1 pb-2 text-sm font-medium">
              General
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Name *</span>
                <input
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  placeholder="For example, 'Standard Haircut'"
                  value={editing.name}
                  onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                />
              </label>
              <div className="block text-sm">
                <span className="mb-1 block font-medium">Description</span>
                <RichTextEditor
                  key={serviceId || 'new'}
                  value={editing.description}
                  onChange={(description) =>
                    setEditing((current: any) => ({ ...current, description }))
                  }
                  placeholder="Describe your service"
                  minHeight={150}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Duration (mins) *</span>
                  <input
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    placeholder="Enter duration"
                    inputMode="decimal"
                    value={editing.durationMinutes}
                    onChange={(event) => {
                      if (isDecimalInput(event.target.value))
                        setEditing({ ...editing, durationMinutes: event.target.value })
                    }}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">
                    Price{currency ? ` (${currency})` : ''} *
                  </span>
                  <input
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    placeholder="Enter price"
                    inputMode="decimal"
                    value={editing.price}
                    onChange={(event) => {
                      if (isDecimalInput(event.target.value))
                        setEditing({ ...editing, price: event.target.value })
                    }}
                  />
                </label>
              </div>
              {editing.introPriceEnabled ? (
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Introductory price</span>
                  <input
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    placeholder="Enter introductory price"
                    inputMode="decimal"
                    value={editing.introPrice}
                    onChange={(event) => {
                      if (isDecimalInput(event.target.value))
                        setEditing({ ...editing, introPrice: event.target.value })
                    }}
                  />
                </label>
              ) : null}
            </div>
            <div className="space-y-4">
              <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
                <label className="flex items-center justify-between gap-3 text-sm font-medium">
                  Active
                  <Switch
                    id="serviceActive"
                    checked={!!editing.isActive}
                    onChange={(checked) => setEditing({ ...editing, isActive: checked })}
                  />
                </label>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium">Public</p>
                    <Tooltip text="Show this service on online booking and consultation pages." />
                  </div>
                  <Switch
                    id="servicePublic"
                    checked={!!editing.isPublic}
                    onChange={(checked) => setEditing({ ...editing, isPublic: checked })}
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium">Introductory price</p>
                    <Tooltip text="First booking of this service uses the intro amount. Later bookings use the regular price." />
                  </div>
                  <Switch
                    id="serviceIntro"
                    checked={!!editing.introPriceEnabled}
                    onChange={(checked) => setEditing({ ...editing, introPriceEnabled: checked })}
                  />
                </div>
                <div className="space-y-2 border-t border-gray-100 pt-3 text-sm">
                  <div className="flex justify-between">
                    <span>Service Price:</span>
                    <span>{money(currency, price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service Total:</span>
                    <span>{money(currency, serviceTotal)}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Total:</span>
                    <span>{money(currency, serviceTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          <div className="mt-4">{actions}</div>
        </form>
      )}
    </StaffLayout>
  )
}
