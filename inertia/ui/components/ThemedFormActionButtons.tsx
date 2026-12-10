import { Link } from '@inertiajs/react'

type Mode = 'create' | 'edit'

type Props = {
  mode: Mode
  resourceLabel: string
  isPending?: boolean
  onCancel?: () => void
}

type ActionBarProps = Props & {
  backHref?: string
  showSubmit?: boolean
}

const cancelClass =
  'rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50'
const submitClass =
  'rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60'

export function formSubmitLabel(mode: Mode, resourceLabel: string, isPending?: boolean) {
  if (isPending) return mode === 'create' ? 'Creating...' : 'Updating...'
  return mode === 'create' ? `Create ${resourceLabel}` : `Update ${resourceLabel}`
}

export function FormCancelButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cancelClass}>
      Cancel
    </button>
  )
}

export function FormSubmitButton({
  mode,
  resourceLabel,
  isPending,
  type = 'submit',
  onClick,
}: {
  mode: Mode
  resourceLabel: string
  isPending?: boolean
  type?: 'submit' | 'button'
  onClick?: () => void
}) {
  return (
    <button type={type} onClick={onClick} disabled={isPending} className={submitClass}>
      {formSubmitLabel(mode, resourceLabel, isPending)}
    </button>
  )
}

export function ThemedFormPrimaryButton({
  mode,
  resourceLabel,
  isPending,
}: Omit<Props, 'onCancel'>) {
  return <FormSubmitButton mode={mode} resourceLabel={resourceLabel} isPending={isPending} />
}

export function FormActionBar({
  mode,
  resourceLabel,
  isPending,
  onCancel,
  backHref,
  showSubmit = true,
}: ActionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {backHref ? (
        <Link
          href={backHref}
          className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          Back
        </Link>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">
        {onCancel ? <FormCancelButton onClick={onCancel} /> : null}
        {showSubmit ? (
          <FormSubmitButton mode={mode} resourceLabel={resourceLabel} isPending={isPending} />
        ) : null}
      </div>
    </div>
  )
}

export default function ThemedFormActionButtons({
  mode,
  resourceLabel,
  isPending,
  onCancel,
}: Props) {
  return (
    <div className="flex items-center gap-2">
      {onCancel ? <FormCancelButton onClick={onCancel} /> : null}
      <FormSubmitButton mode={mode} resourceLabel={resourceLabel} isPending={isPending} />
    </div>
  )
}
