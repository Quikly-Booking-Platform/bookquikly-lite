import { useEffect, useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons'
import dayjs from 'dayjs'
import StaffLayout from '~/layouts/StaffLayout'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import {
  JOB_TITLE_OTHER_ID,
  JOB_TITLES,
  getJobTitleDisplayName,
  isCustomJobTitle,
  isPresetJobTitleId,
  jobTitleName,
  resolveJobTitleId,
} from '~/lib/job_titles'
import ColorPicker from '~/ui/forms/ColorPicker'
import Switch from '~/ui/components/Switch'
import RichTextEditor from '~/ui/forms/rich-text/Editor'
import { FormActionBar } from '~/ui/components/ThemedFormActionButtons'
import { toast, toastError } from '~/ui/components/Toast'
import { confirmPasswordError, emailFieldError, passwordFieldError } from '~/lib/field_validation'
import { dialCodeForCountry, dialCodeOptions } from '~/lib/phone_codes'
import { useBusiness } from './settings/_hooks'
import { useSaveStaff, useStaffList } from './staff/_hooks'

type ScheduleRange = { opensAt: string; closesAt: string }
type ScheduleDay = { weekday: number; isClosed: boolean; ranges: ScheduleRange[] }

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const TIME_OPTIONS = Array.from({ length: 24 * 4 }, (_, index) => {
  const minutes = index * 15
  const value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  return { value, label: dayjs(`2026-01-01T${value}`).format('hh:mm A') }
})

function emptySchedule(): ScheduleDay[] {
  return WEEK_ORDER.map((weekday) => ({
    weekday,
    isClosed: weekday === 0 || weekday === 6,
    ranges: [{ opensAt: '09:00', closesAt: '17:00' }],
  }))
}

function scheduleFromHours(
  hours: { weekday: number; opensAt: string; closesAt: string; isClosed: boolean | number }[]
): ScheduleDay[] {
  return WEEK_ORDER.map((weekday) => {
    const hour = hours.find((item) => Number(item.weekday) === weekday)
    return {
      weekday,
      isClosed: hour ? Boolean(hour.isClosed) : weekday === 0 || weekday === 6,
      ranges: [{ opensAt: hour?.opensAt || '09:00', closesAt: hour?.closesAt || '17:00' }],
    }
  })
}

function normalizeSchedule(schedule?: ScheduleDay[]): ScheduleDay[] {
  if (!schedule?.length) return emptySchedule()
  return WEEK_ORDER.map((weekday) => {
    const day = schedule.find((item) => Number(item.weekday) === weekday)
    return {
      weekday,
      isClosed: day ? Boolean(day.isClosed) : true,
      ranges:
        day?.ranges && day.ranges.length > 0
          ? day.ranges
          : [{ opensAt: '09:00', closesAt: '17:00' }],
    }
  })
}

function plainText(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function clockLabel(value: string) {
  return dayjs(`2026-01-01T${value}`).format('h:mm A')
}

function normalizeColor(value: string) {
  return value.replace('#', '').trim()
}

export default function StaffFormPage({ staffId }: { staffId: string | null }) {
  const query = useStaffList()
  const save = useSaveStaff()
  const business = useBusiness()
  const [editing, setEditing] = useState<any>(null)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [selectedDay, setSelectedDay] = useState(1)
  const [attempted, setAttempted] = useState(false)
  const [jobTitleOther, setJobTitleOther] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [loadedId, setLoadedId] = useState<string | null>(null)
  const missing =
    Boolean(staffId) && !query.isLoading && !(query.data || []).some((row) => row.id === staffId)

  useEffect(() => {
    if (staffId) {
      if (!query.data || loadedId === staffId) return
      const row = query.data.find((item) => item.id === staffId)
      if (!row) return
      setEditing({
        ...row,
        password: '',
        jobTitle: row.jobTitle || '',
        bio: row.bio || '',
        phone: row.phone || '',
        phoneCode: row.phoneCode || dialCodeForCountry(business.data?.business.countryIso2),
        color: normalizeColor(row.color || '111827'),
        isActive: Boolean(row.isActive),
        branchId: business.data?.branch?.id || row.branchId || '',
        schedule: normalizeSchedule(row.schedule as ScheduleDay[] | undefined),
      })
      setConfirmPassword('')
      setJobTitleOther(isCustomJobTitle(row.jobTitle))
      setLoadedId(staffId)
      return
    }
    if (editing || !business.data) return
    setEditing({
      fullName: '',
      email: '',
      password: '',
      role: '',
      jobTitle: '',
      bio: '',
      phone: '',
      phoneCode: dialCodeForCountry(business.data.business.countryIso2),
      color: '111827',
      isActive: true,
      branchId: business.data.branch?.id || '',
      schedule: scheduleFromHours(business.data.hours || []),
    })
  }, [staffId, query.data, business.data, editing, loadedId])

  const passwordRequired = !staffId
  const nameError = editing && !String(editing.fullName || '').trim() ? 'Enter a full name.' : ''
  const jobTitleError = !editing
    ? ''
    : jobTitleOther
      ? String(editing.jobTitle || '').trim()
        ? ''
        : 'Enter a job title.'
      : editing.jobTitle
        ? ''
        : 'Select a job title.'
  const roleError = editing && !editing.role ? 'Select a role.' : ''
  const phoneError = editing && !String(editing.phone || '').trim() ? 'Enter a phone number.' : ''
  const emailError = editing ? emailFieldError(editing.email || '') || serverErrors.email || '' : ''
  const passwordError = editing ? passwordFieldError(editing.password || '', passwordRequired) : ''
  const confirmError = editing
    ? confirmPasswordError(
        editing.password || '',
        confirmPassword,
        passwordRequired || Boolean(editing.password)
      )
    : ''
  const colorValue = normalizeColor(editing?.color || '')
  const colorValid = /^[0-9a-fA-F]{6}$/.test(colorValue)
  const colorError = colorValid ? '' : 'Enter a 6-digit hex color.'
  const bioLength = plainText(editing?.bio || '').length
  const bioError = bioLength > 5000 ? 'Bio must be 5000 characters or fewer.' : ''
  const hoursError = editing
    ? ((editing.schedule || []) as ScheduleDay[]).reduce((message, day) => {
        if (message || day.isClosed) return message
        const invalid = day.ranges.some((range) => range.closesAt <= range.opensAt)
        return invalid
          ? `${DAY_NAMES[day.weekday]} closing time must be after the opening time.`
          : ''
      }, '')
    : ''
  const shown = (message: string) => (attempted && message ? message : '')
  const fieldClass = (message: string, extra = 'w-full rounded-md px-3 py-2 text-sm') =>
    `${extra} border ${shown(message) ? 'border-red-500' : 'border-gray-300'}`
  const labelClass = (message: string) =>
    `mb-1 block font-medium ${shown(message) ? 'text-red-600' : ''}`
  const jobOptions = useMemo(
    () => JOB_TITLES.map((title) => ({ value: title.id, label: title.name })),
    []
  )
  const selectedJobTitleId = jobTitleOther
    ? JOB_TITLE_OTHER_ID
    : (() => {
        const resolved = resolveJobTitleId(editing?.jobTitle)
        return resolved && isPresetJobTitleId(resolved) ? resolved : ''
      })()

  const selectedSchedule: ScheduleDay | undefined = editing?.schedule?.find(
    (day: ScheduleDay) => day.weekday === selectedDay
  )

  function updateDay(weekday: number, next: Partial<ScheduleDay>) {
    setEditing((current: any) => ({
      ...current,
      schedule: current.schedule.map((day: ScheduleDay) =>
        day.weekday === weekday ? { ...day, ...next } : day
      ),
    }))
  }

  const actions = (
    <FormActionBar
      mode={staffId ? 'edit' : 'create'}
      resourceLabel="staff"
      isPending={save.isPending}
      backHref="/staff/staff"
      onCancel={() => router.visit('/staff/staff')}
    />
  )

  return (
    <StaffLayout>
      {missing ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">This staff member could not be found.</p>
          <FormActionBar
            mode="edit"
            resourceLabel="staff"
            backHref="/staff/staff"
            onCancel={() => router.visit('/staff/staff')}
            showSubmit={false}
          />
        </div>
      ) : !editing ? (
        <p className="text-sm text-gray-600">Loading staff...</p>
      ) : (
        <form
          onSubmit={async (event) => {
            event.preventDefault()
            setAttempted(true)
            setServerErrors({})
            const firstError = [
              nameError,
              jobTitleError,
              bioError,
              roleError,
              phoneError,
              emailFieldError(editing.email || ''),
              passwordError,
              confirmError,
              colorError,
              hoursError,
            ].find(Boolean)
            if (firstError) {
              toast.error(firstError)
              return
            }
            try {
              const payload: Record<string, unknown> = {
                id: staffId || undefined,
                fullName: editing.fullName.trim(),
                email: editing.email.trim(),
                role: editing.role,
                isActive: Boolean(editing.isActive),
                jobTitle: jobTitleOther
                  ? String(editing.jobTitle || '').trim()
                  : getJobTitleDisplayName(editing.jobTitle) || editing.jobTitle,
                bio: editing.bio || null,
                phone: editing.phone.trim(),
                phoneCode: editing.phoneCode,
                color: colorValue.toLowerCase(),
                schedule: editing.schedule,
              }
              if (editing.password) payload.password = editing.password
              await save.mutateAsync(payload)
              toast.success(staffId ? 'Staff updated.' : 'Staff created.')
              router.visit('/staff/staff')
            } catch (caught) {
              const message =
                caught instanceof Error && caught.message ? caught.message : 'Could not save staff.'
              if (/email/i.test(message)) setServerErrors({ email: message })
              toastError(caught, 'Could not save staff.')
            }
          }}
        >
          <div className="mb-4">
            <h1 className="text-2xl font-semibold">{staffId ? 'Edit staff' : 'Add staff'}</h1>
          </div>
          <div className="mb-4">{actions}</div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
                <label className="block text-sm">
                  <span className={labelClass(nameError)}>Full Name *</span>
                  <input
                    className={fieldClass(nameError)}
                    placeholder="John Smith"
                    value={editing.fullName}
                    aria-invalid={shown(nameError) ? true : undefined}
                    onChange={(event) => setEditing({ ...editing, fullName: event.target.value })}
                  />
                  {shown(nameError) ? (
                    <span className="mt-1 block text-sm text-red-600">{nameError}</span>
                  ) : null}
                </label>
                <FormSelectWithSearch
                  name="jobTitle"
                  label="Job Title *"
                  placeholder="Select a job title"
                  searchPlaceholder="Search job titles"
                  value={selectedJobTitleId}
                  onChange={(value) => {
                    if (value === JOB_TITLE_OTHER_ID) {
                      setJobTitleOther(true)
                      const currentId = resolveJobTitleId(editing.jobTitle)
                      setEditing({
                        ...editing,
                        jobTitle:
                          currentId && isPresetJobTitleId(currentId) ? '' : editing.jobTitle || '',
                      })
                      return
                    }
                    setJobTitleOther(false)
                    setEditing({ ...editing, jobTitle: jobTitleName(value) })
                  }}
                  options={jobOptions}
                  error={shown(jobTitleError) && !jobTitleOther ? jobTitleError : undefined}
                />
                {jobTitleOther ? (
                  <FormInput
                    name="jobTitleCustom"
                    label="Custom job title"
                    placeholder="Type a job title"
                    value={editing.jobTitle}
                    onChange={(event) => setEditing({ ...editing, jobTitle: event.target.value })}
                    error={shown(jobTitleError) || undefined}
                  />
                ) : null}
                <div className="block text-sm">
                  <span className="mb-1 block font-medium">Bio</span>
                  <p
                    className={`mb-1 text-xs ${shown(bioError) ? 'text-red-600' : 'text-gray-500'}`}
                  >
                    {bioLength} / 5000 characters
                  </p>
                  <RichTextEditor
                    key={staffId || 'new'}
                    value={editing.bio}
                    onChange={(bio) => setEditing((current: any) => ({ ...current, bio }))}
                    placeholder="Tell customers about this team member's experience and specialties."
                    minHeight={140}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum 5000 characters, including formatting. This keeps the biography readable
                    on your public profile.
                  </p>
                  {shown(bioError) ? (
                    <span className="mt-1 block text-sm text-red-600">{bioError}</span>
                  ) : null}
                </div>
                <FormSelectWithSearch
                  name="role"
                  label="Role *"
                  placeholder="Select a role"
                  value={editing.role}
                  onChange={(value) => setEditing({ ...editing, role: value })}
                  options={[
                    { value: 'owner', label: 'Owner' },
                    { value: 'team', label: 'Team member' },
                  ]}
                  error={shown(roleError) || undefined}
                />
                <div className="text-sm">
                  <span className={labelClass(phoneError)}>Phone *</span>
                  <div className="flex gap-2">
                    <select
                      className={`rounded-md border px-2 py-2 text-sm ${
                        shown(phoneError) ? 'border-red-500' : 'border-gray-300'
                      }`}
                      value={editing.phoneCode}
                      onChange={(event) =>
                        setEditing({ ...editing, phoneCode: event.target.value })
                      }
                      aria-label="Phone country code"
                    >
                      {dialCodeOptions(editing.phoneCode).map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                    <input
                      className={fieldClass(phoneError)}
                      placeholder="0218786879"
                      value={editing.phone}
                      aria-invalid={shown(phoneError) ? true : undefined}
                      onChange={(event) => setEditing({ ...editing, phone: event.target.value })}
                    />
                  </div>
                  {shown(phoneError) ? (
                    <span className="mt-1 block text-sm text-red-600">{phoneError}</span>
                  ) : null}
                </div>
                <label className="block text-sm">
                  <span className={labelClass(emailError)}>Email *</span>
                  <input
                    className={fieldClass(emailError)}
                    type="email"
                    placeholder="Enter Email"
                    value={editing.email}
                    aria-invalid={shown(emailError) ? true : undefined}
                    onChange={(event) => {
                      setServerErrors((current) => ({ ...current, email: '' }))
                      setEditing({ ...editing, email: event.target.value })
                    }}
                  />
                  {shown(emailError) ? (
                    <span className="mt-1 block text-sm text-red-600">{emailError}</span>
                  ) : null}
                </label>
                <label className="block text-sm">
                  <span className={labelClass(passwordError)}>Password{staffId ? '' : ' *'}</span>
                  <input
                    className={fieldClass(passwordError)}
                    type="password"
                    value={editing.password || ''}
                    aria-invalid={shown(passwordError) ? true : undefined}
                    onChange={(event) => setEditing({ ...editing, password: event.target.value })}
                  />
                  {shown(passwordError) ? (
                    <span className="mt-1 block text-sm text-red-600">{passwordError}</span>
                  ) : null}
                </label>
                <label className="block text-sm">
                  <span className={labelClass(confirmError)}>
                    Confirm password{staffId ? '' : ' *'}
                  </span>
                  <input
                    className={fieldClass(confirmError)}
                    type="password"
                    value={confirmPassword}
                    aria-invalid={shown(confirmError) ? true : undefined}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                  {shown(confirmError) ? (
                    <span className="mt-1 block text-sm text-red-600">{confirmError}</span>
                  ) : null}
                </label>
                <div className="text-sm">
                  <span className={labelClass(colorError)}>Color *</span>
                  <input
                    className={fieldClass(colorError)}
                    value={editing.color}
                    aria-invalid={shown(colorError) ? true : undefined}
                    onChange={(event) =>
                      setEditing({ ...editing, color: normalizeColor(event.target.value) })
                    }
                    aria-label="Staff color"
                  />
                  <div className="mt-2">
                    <ColorPicker
                      value={editing.color || ''}
                      onChange={(color) => setEditing({ ...editing, color: normalizeColor(color) })}
                    />
                  </div>
                  {shown(colorError) ? (
                    <span className="mt-1 block text-sm text-red-600">{colorError}</span>
                  ) : null}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <Switch
                      id="staffActive"
                      checked={!!editing.isActive}
                      onChange={(checked) => setEditing({ ...editing, isActive: checked })}
                    />
                    Active
                  </label>
                  <p className="mt-1 text-xs text-gray-500">Can sign in and use the staff app.</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 text-base font-semibold">Schedule</h2>
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium">Business Hours</p>
                  <button
                    type="button"
                    className="text-gray-400 hover:text-gray-700"
                    aria-label="Reset schedule to opening hours"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        schedule: scheduleFromHours(business.data?.hours || []),
                      })
                    }
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
                <div className="mb-4 grid grid-cols-7 gap-1 text-center text-xs">
                  {WEEK_ORDER.map((weekday) => {
                    const day = editing.schedule.find(
                      (item: ScheduleDay) => item.weekday === weekday
                    )
                    return (
                      <div key={weekday}>
                        <p className="mb-1 font-medium">{DAY_NAMES[weekday].slice(0, 3)}</p>
                        {day && !day.isClosed ? (
                          day.ranges.map((range: ScheduleRange, index: number) => (
                            <p key={index} className="text-[10px] leading-4 text-gray-600">
                              {clockLabel(range.opensAt)} - {clockLabel(range.closesAt)}
                            </p>
                          ))
                        ) : (
                          <p className="text-[10px] text-gray-400">Closed</p>
                        )}
                      </div>
                    )
                  })}
                </div>
                <p className="text-xs font-semibold tracking-wide text-gray-500">QUICK SETUP</p>
                <button
                  type="button"
                  className="mt-2 rounded-md bg-teal-700 px-3 py-1.5 text-sm text-white"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      schedule: scheduleFromHours(business.data?.hours || []),
                    })
                  }
                >
                  Use opening hours for open days
                </button>
                <div className="mt-4 flex justify-center gap-2">
                  {WEEK_ORDER.map((weekday) => {
                    const day = editing.schedule.find(
                      (item: ScheduleDay) => item.weekday === weekday
                    )
                    const open = day && !day.isClosed
                    return (
                      <button
                        type="button"
                        key={weekday}
                        className={`h-9 w-9 rounded-full text-sm font-medium ${
                          selectedDay === weekday
                            ? 'bg-teal-700 text-white'
                            : open
                              ? 'bg-gray-200 text-gray-800'
                              : 'bg-gray-100 text-gray-400'
                        }`}
                        onClick={() => setSelectedDay(weekday)}
                        aria-label={DAY_NAMES[weekday]}
                      >
                        {DAY_LETTERS[weekday]}
                      </button>
                    )
                  })}
                </div>
                {shown(hoursError) ? (
                  <p className="mt-3 text-sm text-red-600">{hoursError}</p>
                ) : null}
                {selectedSchedule ? (
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-medium">{DAY_NAMES[selectedDay]}</p>
                      <label className="flex items-center gap-2 text-sm">
                        <Switch
                          id="staffDayOpen"
                          checked={!selectedSchedule.isClosed}
                          onChange={(checked) =>
                            updateDay(selectedDay, {
                              isClosed: !checked,
                              ranges:
                                selectedSchedule.ranges.length > 0
                                  ? selectedSchedule.ranges
                                  : [{ opensAt: '09:00', closesAt: '17:00' }],
                            })
                          }
                        />
                        Open
                      </label>
                    </div>
                    {!selectedSchedule.isClosed
                      ? selectedSchedule.ranges.map((range: ScheduleRange, index: number) => (
                          <div key={index} className="mb-2 flex items-center gap-2">
                            <select
                              className={`rounded-md border px-2 py-2 text-sm ${
                                shown(hoursError) && range.closesAt <= range.opensAt
                                  ? 'border-red-500'
                                  : 'border-gray-300'
                              }`}
                              value={range.opensAt}
                              onChange={(event) => {
                                const ranges = selectedSchedule.ranges.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, opensAt: event.target.value }
                                    : item
                                )
                                updateDay(selectedDay, { ranges })
                              }}
                            >
                              {TIME_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            <span className="text-sm text-gray-500">to</span>
                            <select
                              className={`rounded-md border px-2 py-2 text-sm ${
                                shown(hoursError) && range.closesAt <= range.opensAt
                                  ? 'border-red-500'
                                  : 'border-gray-300'
                              }`}
                              value={range.closesAt}
                              onChange={(event) => {
                                const ranges = selectedSchedule.ranges.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, closesAt: event.target.value }
                                    : item
                                )
                                updateDay(selectedDay, { ranges })
                              }}
                            >
                              {TIME_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            {selectedSchedule.ranges.length > 1 ? (
                              <button
                                type="button"
                                className="text-gray-500"
                                aria-label="Remove hours"
                                onClick={() =>
                                  updateDay(selectedDay, {
                                    ranges: selectedSchedule.ranges.filter(
                                      (_, itemIndex) => itemIndex !== index
                                    ),
                                  })
                                }
                              >
                                −
                              </button>
                            ) : null}
                          </div>
                        ))
                      : null}
                    {!selectedSchedule.isClosed ? (
                      <button
                        type="button"
                        className="mt-1 flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600"
                        aria-label="Add hours"
                        onClick={() =>
                          updateDay(selectedDay, {
                            ranges: [
                              ...selectedSchedule.ranges,
                              { opensAt: '09:00', closesAt: '17:00' },
                            ],
                          })
                        }
                      >
                        <FontAwesomeIcon icon={faPlus} />
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-4">{actions}</div>
        </form>
      )}
    </StaffLayout>
  )
}
