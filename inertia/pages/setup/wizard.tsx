import { useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import { countrySelectOptions, findCountry } from '~/lib/countries'
import { confirmPasswordError, emailFieldError, passwordFieldError } from '~/lib/field_validation'
import { timezoneOptionsForCountry } from '~/lib/timezones'
import { toast, toastError } from '~/ui/components/Toast'
import QuiklyMarkIcon from '~/ui/components/QuiklyMarkIcon'
import { useCompleteSetup, useSetupStatus } from './_hooks'

const steps = ['Welcome', 'Business', 'Owner', 'Integrations']
const integrationTabs = ['SMTP', 'Twilio'] as const
const integrationKeys = [
  'smtpHost',
  'smtpPort',
  'smtpUsername',
  'smtpPassword',
  'smtpFrom',
  'twilioSid',
  'twilioToken',
  'twilioFrom',
] as const

export default function SetupWizard() {
  const status = useSetupStatus()
  const complete = useCompleteSetup()
  const [step, setStep] = useState(0)
  const [integrationTab, setIntegrationTab] = useState<(typeof integrationTabs)[number]>('SMTP')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [ownerTouched, setOwnerTouched] = useState({
    email: false,
    password: false,
    confirm: false,
  })
  const [ownerAttempted, setOwnerAttempted] = useState(false)
  const [form, setForm] = useState({
    businessName: '',
    timezone: 'Pacific/Auckland',
    countryIso2: 'nz',
    currency: 'NZD',
    ownerName: '',
    ownerEmail: '',
    ownerPassword: '',
    smtpHost: '',
    smtpPort: '',
    smtpUsername: '',
    smtpPassword: '',
    smtpFrom: '',
    twilioSid: '',
    twilioToken: '',
    twilioFrom: '',
  })

  const countries = useMemo(() => countrySelectOptions(form.countryIso2), [form.countryIso2])
  const timezones = useMemo(
    () =>
      timezoneOptionsForCountry(
        form.countryIso2,
        findCountry(form.countryIso2)?.timezone,
        form.timezone
      ),
    [form.countryIso2, form.timezone]
  )

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function setCountry(iso2: string) {
    const country = findCountry(iso2)
    setForm((current) => ({
      ...current,
      countryIso2: iso2.toLowerCase(),
      timezone: country?.timezone || current.timezone,
      currency: country?.currency || current.currency,
    }))
  }

  const emailError = emailFieldError(form.ownerEmail)
  const passwordError = passwordFieldError(form.ownerPassword)
  const confirmError = confirmPasswordError(form.ownerPassword, confirmPassword)
  const showEmailError = (ownerTouched.email || ownerAttempted) && emailError
  const showPasswordError = (ownerTouched.password || ownerAttempted) && passwordError
  const showConfirmError = (ownerTouched.confirm || ownerAttempted) && confirmError

  function ownerFieldsValid() {
    return !emailError && !passwordError && !confirmError
  }

  function continueStep() {
    if (step === 2 && !ownerFieldsValid()) {
      setOwnerAttempted(true)
      return
    }
    setStep((value) => value + 1)
  }

  async function finish(skipIntegrations = false) {
    if (!ownerFieldsValid()) {
      setOwnerAttempted(true)
      setStep(2)
      return
    }
    const payload = skipIntegrations
      ? { ...form, ...Object.fromEntries(integrationKeys.map((key) => [key, ''])) }
      : form
    try {
      await complete.mutateAsync(payload)
      toast.success('Setup complete.')
      router.visit('/staff/calendar')
    } catch (err) {
      toastError(err, 'Setup failed')
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="mb-4 flex items-center gap-3">
        <QuiklyMarkIcon size={40} />
        <h1 className="text-2xl font-semibold">Set up Quikly Lite</h1>
      </div>
      <p className="mt-1 text-sm text-gray-600">
        Step {step + 1} of {steps.length}: {steps[step]}
      </p>
      <div className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        {step === 0 ? (
          <div>
            <p>This computer will keep your bookings and customers in a local database.</p>
            <p className="mt-2 text-sm text-gray-600">
              Data folder: {status.data?.dataDir || 'Preparing...'}
            </p>
          </div>
        ) : null}
        {step === 1 ? (
          <>
            <FormInput
              label="Business name"
              value={form.businessName}
              onChange={(e) => set('businessName', e.target.value)}
            />
            <FormSelectWithSearch
              name="countryIso2"
              label="Country"
              placeholder="Select a country"
              searchPlaceholder="Search countries..."
              value={form.countryIso2}
              onChange={setCountry}
              options={countries}
            />
            <FormSelectWithSearch
              name="timezone"
              label="Timezone"
              placeholder="Select a timezone"
              searchPlaceholder="Search timezones..."
              value={form.timezone}
              onChange={(value) => set('timezone', value)}
              options={timezones}
            />
            <FormInput
              label="Currency"
              value={form.currency}
              onChange={(e) => set('currency', e.target.value)}
            />
          </>
        ) : null}
        {step === 2 ? (
          <>
            <FormInput
              label="Your name"
              value={form.ownerName}
              onChange={(e) => set('ownerName', e.target.value)}
            />
            <FormInput
              label="Email"
              type="email"
              value={form.ownerEmail}
              error={showEmailError || undefined}
              onChange={(e) => set('ownerEmail', e.target.value)}
              onBlur={() => setOwnerTouched((current) => ({ ...current, email: true }))}
            />
            <FormInput
              label="Password"
              type="password"
              value={form.ownerPassword}
              error={showPasswordError || undefined}
              onChange={(e) => set('ownerPassword', e.target.value)}
              onBlur={() => setOwnerTouched((current) => ({ ...current, password: true }))}
            />
            <FormInput
              label="Confirm password"
              type="password"
              value={confirmPassword}
              error={showConfirmError || undefined}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => setOwnerTouched((current) => ({ ...current, confirm: true }))}
            />
          </>
        ) : null}
        {step === 3 ? (
          <>
            <p className="text-sm text-gray-600">
              Optional. You can skip these and add them later in Settings. Email and SMS stay off
              until you enable them.
            </p>
            <div
              className="flex gap-1 rounded-lg bg-gray-100 p-1"
              role="tablist"
              aria-label="Integrations"
            >
              {integrationTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={integrationTab === tab}
                  className={`flex-1 rounded-md px-3 py-2 text-sm ${integrationTab === tab ? 'bg-white font-medium text-teal-800 shadow-sm' : 'text-gray-600'}`}
                  onClick={() => setIntegrationTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
            {integrationTab === 'SMTP' ? (
              <div className="space-y-4" role="tabpanel">
                <FormInput
                  label="SMTP host"
                  value={form.smtpHost}
                  onChange={(e) => set('smtpHost', e.target.value)}
                />
                <FormInput
                  label="SMTP port"
                  value={form.smtpPort}
                  onChange={(e) => set('smtpPort', e.target.value)}
                />
                <FormInput
                  label="SMTP username"
                  value={form.smtpUsername}
                  onChange={(e) => set('smtpUsername', e.target.value)}
                />
                <FormInput
                  label="SMTP password"
                  type="password"
                  value={form.smtpPassword}
                  onChange={(e) => set('smtpPassword', e.target.value)}
                />
                <FormInput
                  label="SMTP from address"
                  value={form.smtpFrom}
                  onChange={(e) => set('smtpFrom', e.target.value)}
                />
              </div>
            ) : null}
            {integrationTab === 'Twilio' ? (
              <div className="space-y-4" role="tabpanel">
                <FormInput
                  label="Twilio account SID"
                  value={form.twilioSid}
                  onChange={(e) => set('twilioSid', e.target.value)}
                />
                <FormInput
                  label="Twilio auth token"
                  type="password"
                  value={form.twilioToken}
                  onChange={(e) => set('twilioToken', e.target.value)}
                />
                <FormInput
                  label="Twilio from number"
                  value={form.twilioFrom}
                  onChange={(e) => set('twilioFrom', e.target.value)}
                />
              </div>
            ) : null}
          </>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          {step === 0 ? (
            <span />
          ) : (
            <button
              type="button"
              className="rounded-md border px-4 py-2 text-sm"
              onClick={() => setStep((value) => value - 1)}
            >
              Back
            </button>
          )}
          <div className="flex items-center gap-2">
            {step === 3 ? (
              <button
                type="button"
                className="rounded-md border px-4 py-2 text-sm"
                onClick={() => finish(true)}
                disabled={complete.isPending}
              >
                Skip
              </button>
            ) : null}
            {step < 3 ? (
              <button
                type="button"
                className="rounded-md bg-teal-700 px-4 py-2 text-sm text-white"
                onClick={continueStep}
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                className="rounded-md bg-teal-700 px-4 py-2 text-sm text-white"
                onClick={() => finish()}
                disabled={complete.isPending}
              >
                {complete.isPending ? 'Saving...' : 'Finish setup'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
