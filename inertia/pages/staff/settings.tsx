import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '~/layouts/StaffLayout'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import Switch from '~/ui/components/Switch'
import ThemeToggle from '~/ui/components/ThemeToggle'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import { toast, toastError } from '~/ui/components/Toast'
import { countrySelectOptions, findCountry } from '~/lib/countries'
import { timezoneOptionsForCountry } from '~/lib/timezones'
import {
  useBusiness,
  useIntegrations,
  useSaveBusiness,
  useSaveCalendarSettings,
  useSaveHours,
  useSaveIntegrations,
} from './settings/_hooks'
import type { CalendarSettings } from './settings/_types'
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const settingsTabs = ['Business', 'Hours', 'Integrations'] as const
const defaultCalendar: CalendarSettings = {
  slotMinutes: 15,
  weekStartsOn: 1,
  bookingGapMinutes: 5,
  bookingEmailDelayMinutes: 5,
  defaultView: 'week',
  scheduleMode: 'staff',
  hoursPadding: 0,
  showTimezone: false,
  hideStaffWithoutSchedule: false,
}
const integrationTabs = ['SMTP', 'Twilio'] as const

export default function SettingsPage() {
  const businessQuery = useBusiness()
  const integrationsQuery = useIntegrations()
  const saveBusiness = useSaveBusiness()
  const saveHours = useSaveHours()
  const saveCalendar = useSaveCalendarSettings()
  const saveIntegrations = useSaveIntegrations()
  const [calendar, setCalendar] = useState<CalendarSettings>(defaultCalendar)
  const [business, setBusiness] = useState({
    name: '',
    timezone: '',
    countryIso2: '',
    currency: '',
  })
  const [hours, setHours] = useState<any[]>([])
  const [integrations, setIntegrations] = useState<any>(null)
  const [tab, setTab] = useState<(typeof settingsTabs)[number]>('Business')
  const [integrationTab, setIntegrationTab] = useState<(typeof integrationTabs)[number]>('SMTP')
  const countries = useMemo(
    () => countrySelectOptions(business.countryIso2),
    [business.countryIso2]
  )
  const timezones = useMemo(
    () =>
      timezoneOptionsForCountry(
        business.countryIso2,
        findCountry(business.countryIso2)?.timezone,
        business.timezone
      ),
    [business.countryIso2, business.timezone]
  )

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
      if (businessQuery.data.calendar) {
        setCalendar({
          ...defaultCalendar,
          ...businessQuery.data.calendar,
          showTimezone: Boolean(businessQuery.data.calendar.showTimezone),
          hideStaffWithoutSchedule: Boolean(businessQuery.data.calendar.hideStaffWithoutSchedule),
        })
      }
    }
  }, [businessQuery.data])

  useEffect(() => {
    if (integrationsQuery.data) {
      setIntegrations({ ...integrationsQuery.data, smtpPassword: '', twilioToken: '' })
    }
  }, [integrationsQuery.data])

  async function saveBusinessDetails(successMessage = 'Business details saved.') {
    try {
      await saveBusiness.mutateAsync(business)
      await saveHours.mutateAsync(hours)
      await saveCalendar.mutateAsync(calendar)
      toast.success(successMessage)
    } catch (error) {
      toastError(error, 'Could not save business details.')
    }
  }

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <ThemeToggle />
      </div>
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
          <FormSelectWithSearch
            name="timezone"
            label="Timezone"
            placeholder="Select a timezone"
            searchPlaceholder="Search timezones..."
            value={business.timezone}
            onChange={(value) => setBusiness({ ...business, timezone: value })}
            options={timezones}
          />
          <FormInput
            label="Currency"
            value={business.currency}
            onChange={(e) => setBusiness({ ...business, currency: e.target.value })}
          />
          <div className="md:col-span-2 mt-2">
            <h2 className="text-lg font-semibold">Calendar details</h2>
            <p className="text-sm text-gray-600">
              Control how the calendar looks, including timeslot interval, week start, booking gap,
              booking change email delay, default view, calendar schedule, hours padding, and
              whether slot times show a timezone label.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="slotMinutes"
              label="Timeslot Interval"
              value={String(calendar.slotMinutes)}
              onChange={(value) => setCalendar({ ...calendar, slotMinutes: Number(value) })}
              options={[5, 10, 15, 20, 30, 60].map((value) => ({
                value: String(value),
                label: `${value} minutes`,
              }))}
            />
            <p className="mt-1 text-xs text-gray-500">
              This controls the time intervals shown in your calendar.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="weekStartsOn"
              label="Week Starts On"
              value={String(calendar.weekStartsOn)}
              onChange={(value) => setCalendar({ ...calendar, weekStartsOn: Number(value) })}
              options={[
                { value: '1', label: 'Monday' },
                { value: '0', label: 'Sunday' },
              ]}
            />
            <p className="mt-1 text-xs text-gray-500">
              Choose which day your calendar week should start on.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="bookingGapMinutes"
              label="Next Booking Gap (minutes)"
              value={String(calendar.bookingGapMinutes)}
              onChange={(value) => setCalendar({ ...calendar, bookingGapMinutes: Number(value) })}
              options={[0, 5, 10, 15, 30].map((value) => ({
                value: String(value),
                label: `${value} minutes`,
              }))}
            />
            <p className="mt-1 text-xs text-gray-500">
              Buffer time between appointments. The next available booking slot will start after
              this gap from the previous appointment.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="bookingEmailDelayMinutes"
              label="Booking change email delay"
              value={String(calendar.bookingEmailDelayMinutes)}
              onChange={(value) =>
                setCalendar({ ...calendar, bookingEmailDelayMinutes: Number(value) })
              }
              options={[0, 1, 5, 10, 15, 30].map((value) => ({
                value: String(value),
                label: `${value} minutes`,
              }))}
            />
            <p className="mt-1 text-xs text-gray-500">
              Wait this long after the last calendar edit before sending update emails. Edits inside
              this window are grouped into one email.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="defaultView"
              label="Default Calendar Mode"
              value={calendar.defaultView}
              onChange={(value) =>
                setCalendar({
                  ...calendar,
                  defaultView: value as CalendarSettings['defaultView'],
                })
              }
              options={[
                { value: 'day', label: 'Day' },
                { value: '3day', label: '3 days' },
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
                { value: 'agenda', label: 'Agenda' },
              ]}
            />
            <p className="mt-1 text-xs text-gray-500">
              Choose which view the calendar opens to by default.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="scheduleMode"
              label="Calendar schedule"
              value={calendar.scheduleMode}
              onChange={(value) =>
                setCalendar({
                  ...calendar,
                  scheduleMode: value as CalendarSettings['scheduleMode'],
                })
              }
              options={[
                { value: 'staff', label: 'Staff scheduled' },
                { value: 'service', label: 'Service scheduled' },
              ]}
            />
            <p className="mt-1 text-xs text-gray-500">
              Staff scheduled uses each team member&apos;s working hours. Service scheduled uses
              business hours for every column. Empty time inside those hours stays clickable to add
              a booking.
            </p>
          </div>
          <div>
            <FormSelectWithSearch
              name="hoursPadding"
              label="Business Hours Padding (hours)"
              value={String(calendar.hoursPadding)}
              onChange={(value) => setCalendar({ ...calendar, hoursPadding: Number(value) })}
              options={[0, 1, 2, 3].map((value) => ({
                value: String(value),
                label: String(value),
              }))}
            />
            <p className="mt-1 text-xs text-gray-500">
              Adds extra hours at the start and end of your business hours in the calendar view.
            </p>
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3 md:col-span-2">
            <Switch
              id="showTimezone"
              checked={!!calendar.showTimezone}
              onChange={(checked) => setCalendar({ ...calendar, showTimezone: checked })}
            />
            <span>
              <span className="block text-sm font-medium">Show timezone on appointment slots</span>
              <span className="text-xs text-gray-500">
                When enabled, booked slots show the clinic timezone next to the time.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-3 md:col-span-2">
            <Switch
              id="hideStaffWithoutSchedule"
              checked={!!calendar.hideStaffWithoutSchedule}
              onChange={(checked) =>
                setCalendar({ ...calendar, hideStaffWithoutSchedule: checked })
              }
            />
            <span>
              <span className="block text-sm font-medium">Hide staff with no schedule</span>
              <span className="text-xs text-gray-500">
                When enabled, bookable staff with no hours are omitted from calendar columns.
              </span>
            </span>
          </label>
          <div className="md:col-span-2">
            <FormActionBar
              mode="edit"
              resourceLabel="business"
              isPending={saveBusiness.isPending || saveHours.isPending || saveCalendar.isPending}
              onCancel={() => {
                if (!businessQuery.data) return
                setBusiness({
                  name: businessQuery.data.business.name,
                  timezone: businessQuery.data.business.timezone,
                  countryIso2: businessQuery.data.business.countryIso2,
                  currency: businessQuery.data.business.currency,
                })
                if (businessQuery.data.calendar) {
                  setCalendar({
                    ...defaultCalendar,
                    ...businessQuery.data.calendar,
                    showTimezone: Boolean(businessQuery.data.calendar.showTimezone),
                    hideStaffWithoutSchedule: Boolean(
                      businessQuery.data.calendar.hideStaffWithoutSchedule
                    ),
                  })
                }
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
            await saveBusinessDetails('Hours saved.')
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
            try {
              await saveIntegrations.mutateAsync(integrations)
              toast.success('Integration settings saved.')
            } catch (error) {
              toastError(error, 'Could not save integrations.')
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
