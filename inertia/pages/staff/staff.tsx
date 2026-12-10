import { useState } from 'react'
import StaffLayout, { ManageButton } from '~/layouts/StaffLayout'
import ReportTable from '~/components/ReportTable'
import FormInput from '~/ui/forms/FormInput'
import FormSelectWithSearch from '~/ui/forms/FormSelectWithSearch'
import Switch from '~/ui/components/Switch'
import ThemedFormActionButtons from '~/ui/components/ThemedFormActionButtons'
import { confirmPasswordError, emailFieldError, passwordFieldError } from '~/lib/field_validation'
import { useSaveStaff, useStaffList } from './staff/_hooks'

export default function StaffPage() {
  const query = useStaffList()
  const save = useSaveStaff()
  const [editing, setEditing] = useState<any>(null)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false, confirm: false })
  const [attempted, setAttempted] = useState(false)

  const passwordRequired = !editing?.id
  const emailError = editing ? emailFieldError(editing.email || '') : ''
  const passwordError = editing ? passwordFieldError(editing.password || '', passwordRequired) : ''
  const confirmError = editing
    ? confirmPasswordError(
        editing.password || '',
        confirmPassword,
        passwordRequired || Boolean(editing.password)
      )
    : ''

  return (
    <StaffLayout>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Staff</h1>
        <button
          type="button"
          className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white"
          onClick={() => {
            setConfirmPassword('')
            setTouched({ email: false, password: false, confirm: false })
            setAttempted(false)
            setEditing({ fullName: '', email: '', password: '', role: 'team', isActive: true })
          }}
        >
          Add staff
        </button>
      </div>
      {editing ? (
        <form
          className="mb-4 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            setAttempted(true)
            if (emailError || passwordError || confirmError) return
            await save.mutateAsync(editing)
            setConfirmPassword('')
            setEditing(null)
          }}
        >
          <FormInput
            label="Name"
            value={editing.fullName}
            onChange={(e) => setEditing({ ...editing, fullName: e.target.value })}
          />
          <FormInput
            label="Email"
            type="email"
            value={editing.email}
            error={(touched.email || attempted) && emailError ? emailError : undefined}
            onChange={(e) => setEditing({ ...editing, email: e.target.value })}
            onBlur={() => setTouched((current) => ({ ...current, email: true }))}
          />
          <FormInput
            label="Password"
            type="password"
            value={editing.password || ''}
            error={(touched.password || attempted) && passwordError ? passwordError : undefined}
            onChange={(e) => setEditing({ ...editing, password: e.target.value })}
            onBlur={() => setTouched((current) => ({ ...current, password: true }))}
          />
          <FormInput
            label="Confirm password"
            type="password"
            value={confirmPassword}
            error={(touched.confirm || attempted) && confirmError ? confirmError : undefined}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, confirm: true }))}
          />
          <FormSelectWithSearch
            name="role"
            label="Role"
            value={editing.role}
            onChange={(value) => setEditing({ ...editing, role: value })}
            options={[
              { value: 'owner', label: 'Owner' },
              { value: 'team', label: 'Team member' },
            ]}
          />
          <label className="flex items-center">
            <Switch
              id="staffActive"
              checked={!!editing.isActive}
              onChange={(checked) => setEditing({ ...editing, isActive: checked })}
            />
            <span className="ml-2">Active</span>
          </label>
          <ThemedFormActionButtons
            mode={editing.id ? 'edit' : 'create'}
            resourceLabel="staff"
            isPending={save.isPending}
            onCancel={() => setEditing(null)}
          />
        </form>
      ) : null}
      <ReportTable
        isLoading={query.isLoading}
        rows={query.data || []}
        rowKey={(row) => row.id}
        emptyTitle="No staff yet"
        columns={[
          {
            key: 'name',
            label: 'Name',
            sortValue: (row) => row.fullName,
            render: (row) => row.fullName,
          },
          {
            key: 'email',
            label: 'Email',
            sortValue: (row) => row.email,
            render: (row) => row.email,
          },
          { key: 'role', label: 'Role', sortValue: (row) => row.role, render: (row) => row.role },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (row) => (
              <ManageButton
                label={row.fullName}
                onClick={() => {
                  setConfirmPassword('')
                  setTouched({ email: false, password: false, confirm: false })
                  setAttempted(false)
                  setEditing({ ...row, password: '', isActive: Boolean(row.isActive) })
                }}
              />
            ),
          },
        ]}
      />
    </StaffLayout>
  )
}
