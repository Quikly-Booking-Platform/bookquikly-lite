import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '~/layouts/StaffLayout'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import Switch from '~/ui/components/Switch'
import ThemeToggle from '~/ui/components/ThemeToggle'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import { countrySelectOptions, findCountry } from '~/lib/countries'
import { timezoneSelectOptions } from '~/lib/timezones'
import {
  useBusiness,
  useIntegrations,
  useSaveBusiness,
  useSaveHours,
  useSaveIntegrations,
} from './settings/_hooks'
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const settingsTabs = ['Business', 'Hours', 'Integrations'] as const
const integrationTabs = ['SMTP', 'Twilio'] as const

export default function SettingsPage() {
  const businessQuery = useBusiness()
  const integrationsQuery = useIntegrations()
  const saveBusiness = useSaveBusiness()
  const saveHours = useSaveHours()
  const saveIntegrations = useSaveIntegrations()
  const [business, setBusiness] = useState({
    name: '',
    timezone: '',
    countryIso2: '',
    currency: '',
  })
  const [hours, setHours] = useState<any[]>([])
  const [integrations, setIntegrations] = useState<any>(null)
  const [message, setMessage] = useState('')
  const [tab, setTab] = useState<(typeof settingsTabs)[number]>('Business')
  const [integrationTab, setIntegrationTab] = useState<(typeof integrationTabs)[number]>('SMTP')
  const countries = useMemo(
    () => countrySelectOptions(business.countryIso2),
    [business.countryIso2]
  )
  const timezones = useMemo(() => timezoneSelectOptions(business.timezone), [business.timezone])

  useEffect(() => {
    if (businessQuery.data) {
      setBusiness({
        name: businessQuery.data.business.name,
        timezone: businessQuery.data.business.timezone,
        countryIso2: businessQuery.data.business.countryIso2,
        currency: businessQuery.data.business.currency,
      })
      setHours(
        businessQuery.data.hours.map((hour) => ({ ...hour, isClosed: Boolean(hour.isClosed) }))
      )
    }
  }, [businessQuery.data])

  useEffect(() => {
    if (integrationsQuery.data) {
      setIntegrations({ ...integrationsQuery.data, smtpPassword: '', twilioToken: '' })
    }
  }, [integrationsQuery.data])

  async function saveBusinessDetails() {
    await saveBusiness.mutateAsync(business)
    await saveHours.mutateAsync(hours)
    setMessage('Business details saved.')
  }

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <ThemeToggle />
      </div>
      {message ? <p className="mb-3 text-sm text-teal-800">{message}</p> : null}
      <div
        className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1"
        role="tablist"
        aria-label="Settings"
      >
        {settingsTabs.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={`flex-1 rounded-md px-3 py-2 text-sm ${tab === item ? 'bg-white font-medium text-teal-800 shadow-sm' : 'text-gray-600'}`}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === 'Business' ? (
        <form
          className="mb-6 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            await saveBusinessDetails()
          }}
        >
          <FormInput
            label="Business name"
            value={business.name}
            onChange={(e) => setBusiness({ ...business, name: e.target.value })}
          />
          <FormSelectWithSearch
            name="timezone"
            label="Timezone"
            placeholder="Select a timezone"
            searchPlaceholder="Search timezones..."
            value={business.timezone}
            onChange={(value) => setBusiness({ ...business, timezone: value })}
            options={timezones}
          />
          <FormSelectWithSearch
            name="countryIso2"
            label="Country"
            placeholder="Select a country"
            searchPlaceholder="Search countries..."
            value={business.countryIso2}
            onChange={(value) => {
              const country = findCountry(value)
              setBusiness({
                ...business,
                countryIso2: value.toLowerCase(),
                timezone: country?.timezone || business.timezone,
                currency: country?.currency || business.currency,
              })
            }}
            options={countries}
          />
          <FormInput
            label="Currency"
            value={business.currency}
            onChange={(e) => setBusiness({ ...business, currency: e.target.value })}
          />
          <div className="md:col-span-2">
            <FormActionBar
              mode="edit"
              resourceLabel="business"
              isPending={saveBusiness.isPending || saveHours.isPending}
              onCancel={() => {
                if (!businessQuery.data) return
                setBusiness({
                  name: businessQuery.data.business.name,
                  timezone: businessQuery.data.business.timezone,
                  countryIso2: businessQuery.data.business.countryIso2,
                  currency: businessQuery.data.business.currency,
                })
              }}
            />
          </div>
        </form>
      ) : null}

      {tab === 'Hours' ? (
        <form
          className="mb-6 space-y-2 rounded-xl border bg-white p-4"
          onSubmit={async (event) => {
            event.preventDefault()
            await saveBusinessDetails()
          }}
        >
          {hours.map((hour, index) => (
            <div key={hour.weekday} className="grid grid-cols-4 items-center gap-2 text-sm">
              <span>{days[hour.weekday]}</span>
              <FormInput
                label="Opens"
                value={hour.opensAt}
                onChange={(e) =>
                  setHours(
                    hours.map((item, i) =>
                      i === index ? { ...item, opensAt: e.target.value } : item
                    )
                  )
                }
              />
              <FormInput
                label="Closes"
                value={hour.closesAt}
                onChange={(e) =>
                  setHours(
                    hours.map((item, i) =>
                      i === index ? { ...item, closesAt: e.target.value } : item
                    )
                  )
                }
              />
              <label className="flex items-center">
                <Switch
                  id={`closed-${hour.weekday}`}
                  checked={!!hour.isClosed}
                  onChange={(checked) =>
                    setHours(
                      hours.map((item, i) => (i === index ? { ...item, isClosed: checked } : item))
                    )
                  }
                />
                <span className="ml-2">Closed</span>
              </label>
            </div>
          ))}
          <FormActionBar
            mode="edit"
            resourceLabel="hours"
            isPending={saveBusiness.isPending || saveHours.isPending}
            onCancel={() => {
              if (!businessQuery.data) return
              setHours(
                businessQuery.data.hours.map((hour) => ({
                  ...hour,
                  isClosed: Boolean(hour.isClosed),
                }))
              )
            }}
          />
        </form>
      ) : null}

      {tab === 'Integrations' && integrations ? (
        <form
          className="grid gap-3 rounded-xl border bg-white p-4"
          onSubmit={async (event) => {
            event.preventDefault()
            setMessage('')
            try {
              await saveIntegrations.mutateAsync(integrations)
              setMessage('Integration settings saved.')
            } catch (error) {
              setMessage(error instanceof Error ? error.message : 'Could not save integrations.')
            }
          }}
        >
          <div
            className="flex gap-1 rounded-lg bg-gray-100 p-1"
            role="tablist"
            aria-label="Integrations"
          >
            {integrationTabs.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={integrationTab === item}
                className={`flex-1 rounded-md px-3 py-2 text-sm ${integrationTab === item ? 'bg-white font-medium text-teal-800 shadow-sm' : 'text-gray-600'}`}
                onClick={() => setIntegrationTab(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {integrationTab === 'SMTP' ? (
            <div className="grid gap-3 md:grid-cols-2" role="tabpanel">
              <label className="flex items-center md:col-span-2">
                <Switch
                  id="emailEnabled"
                  checked={!!integrations.emailEnabled}
                  onChange={(checked) =>
                    setIntegrations({ ...integrations, emailEnabled: checked })
                  }
                />
                <span className="ml-2">Enable email</span>
              </label>
              {integrations.emailEnabled ? (
                <>
                  <FormInput
                    label="SMTP host"
                    value={integrations.smtpHost}
                    onChange={(e) => setIntegrations({ ...integrations, smtpHost: e.target.value })}
                  />
                  <FormInput
                    label="SMTP port"
                    value={integrations.smtpPort}
                    onChange={(e) => setIntegrations({ ...integrations, smtpPort: e.target.value })}
                  />
                  <FormInput
                    label="SMTP username"
                    value={integrations.smtpUsername}
                    onChange={(e) =>
                      setIntegrations({ ...integrations, smtpUsername: e.target.value })
                    }
                  />
                  <FormInput
                    label="SMTP password"
                    type="password"
                    value={integrations.smtpPassword}
                    onChange={(e) =>
                      setIntegrations({ ...integrations, smtpPassword: e.target.value })
                    }
                  />
                  <FormInput
                    label="SMTP from address"
                    value={integrations.smtpFrom}
                    onChange={(e) => setIntegrations({ ...integrations, smtpFrom: e.target.value })}
                  />
                </>
              ) : (
                <p className="text-sm text-gray-600 md:col-span-2">
                  Turn on email to edit SMTP settings.
                </p>
              )}
            </div>
          ) : null}

          {integrationTab === 'Twilio' ? (
            <div className="grid gap-3 md:grid-cols-2" role="tabpanel">
              <label className="flex items-center md:col-span-2">
                <Switch
                  id="smsEnabled"
                  checked={!!integrations.smsEnabled}
                  onChange={(checked) => setIntegrations({ ...integrations, smsEnabled: checked })}
                />
                <span className="ml-2">Enable SMS</span>
              </label>
              {integrations.smsEnabled ? (
                <>
                  <FormInput
                    label="Twilio account SID"
                    value={integrations.twilioSid}
                    onChange={(e) =>
                      setIntegrations({ ...integrations, twilioSid: e.target.value })
                    }
                  />
                  <FormInput
                    label="Twilio auth token"
                    type="password"
                    value={integrations.twilioToken}
                    onChange={(e) =>
                      setIntegrations({ ...integrations, twilioToken: e.target.value })
                    }
                  />
                  <FormInput
                    label="Twilio from number"
                    value={integrations.twilioFrom}
                    onChange={(e) =>
                      setIntegrations({ ...integrations, twilioFrom: e.target.value })
                    }
                  />
                </>
              ) : (
                <p className="text-sm text-gray-600 md:col-span-2">
                  Turn on SMS to edit Twilio settings.
                </p>
              )}
            </div>
          ) : null}

          <FormActionBar
            mode="edit"
            resourceLabel="integrations"
            isPending={saveIntegrations.isPending}
            onCancel={() => {
              if (!integrationsQuery.data) return
              setIntegrations({ ...integrationsQuery.data, smtpPassword: '', twilioToken: '' })
            }}
          />
        </form>
      ) : null}
    </StaffLayout>
  )
}
