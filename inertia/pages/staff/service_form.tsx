import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { ResourceFormCard, ResourceFormShell } from '~/components/ResourcePages'
import FormInput from '~/ui/forms/FormInput'
import FormInputNumber from '~/ui/forms/FormInputNumber'
import Switch from '~/ui/components/Switch'
import Tooltip from '~/ui/components/Tooltip'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import { toast, toastError } from '~/ui/components/Toast'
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
    <ResourceFormShell
      title={serviceId ? 'Edit service' : 'Add service'}
      missing={missing}
      missingMessage="This service could not be found."
      loading={!editing}
      loadingMessage="Loading service..."
      backHref="/staff/services"
      resourceLabel="service"
    >
      <form
        onSubmit={async (event) => {
          event.preventDefault()
          if (!editing.name.trim() || !editing.durationMinutes || editing.price === '') {
            toast.error('Enter a name, duration, and price.')
            return
          }
          if (
            !isDecimalValue(String(editing.durationMinutes)) ||
            Number(editing.durationMinutes) <= 0
          ) {
            toast.error('Duration must be a decimal number greater than 0.')
            return
          }
          if (!isDecimalValue(String(editing.price)) || Number(editing.price) < 0) {
            toast.error('Price must be a decimal number.')
            return
          }
          if (
            editing.introPriceEnabled &&
            editing.introPrice !== '' &&
            (!isDecimalValue(String(editing.introPrice)) || Number(editing.introPrice) < 0)
          ) {
            toast.error('Introductory price must be a decimal number.')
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
            toast.success(serviceId ? 'Service updated.' : 'Service created.')
            router.visit('/staff/services')
          } catch (caught) {
            toastError(caught, 'Could not save service.')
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
          <ResourceFormCard>
            <FormInput
              label="Name *"
              placeholder="For example, 'Standard Haircut'"
              value={editing.name}
              onChange={(event) => setEditing({ ...editing, name: event.target.value })}
            />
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
              <FormInputNumber
                label="Duration (mins) *"
                placeholder="Enter duration"
                allowDecimal
                value={editing.durationMinutes}
                onChange={(value) => setEditing({ ...editing, durationMinutes: value })}
              />
              <FormInputNumber
                label={`Price${currency ? ` (${currency})` : ''} *`}
                placeholder="Enter price"
                allowDecimal
                value={editing.price}
                onChange={(value) => setEditing({ ...editing, price: value })}
              />
            </div>
            {editing.introPriceEnabled ? (
              <FormInputNumber
                label="Introductory price"
                placeholder="Enter introductory price"
                allowDecimal
                value={editing.introPrice}
                onChange={(value) => setEditing({ ...editing, introPrice: value })}
              />
            ) : null}
          </ResourceFormCard>
          <div className="space-y-4">
            <ResourceFormCard className="p-4">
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
            </ResourceFormCard>
          </div>
        </div>
        <div className="mt-4">{actions}</div>
      </form>
    </ResourceFormShell>
  )
}
