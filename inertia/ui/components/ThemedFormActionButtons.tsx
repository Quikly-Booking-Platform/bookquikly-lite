import { Link } from '@inertiajs/react'

type Props = {
  mode: 'create' | 'edit'
  resourceLabel: string
  isPending?: boolean
  onCancel?: () => void
}

type ActionBarProps = Props & {
  backHref: string
  showSubmit?: boolean
}

export function ThemedFormPrimaryButton({
  mode,
  resourceLabel,
  isPending,
}: Omit<Props, 'onCancel'>) {
  const label = isPending
    ? mode === 'create'
      ? 'Creating...'
      : 'Saving...'
    : mode === 'create'
      ? `Create ${resourceLabel}`
      : 'Save changes'
  return (
    <button
      type="submit"
      disabled={isPending}
      className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {label}
    </button>
  )
}

export function FormActionBar({
  mode,
  resourceLabel,
  isPending,
  onCancel,
  backHref,
  showSubmit = true,
}: ActionBarProps) {
  const label = isPending
    ? mode === 'create'
      ? 'Creating...'
      : 'Updating...'
    : mode === 'create'
      ? `Create ${resourceLabel}`
      : `Update ${resourceLabel}`

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link
        href={backHref}
        className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
      >
        Back
      </Link>
      <div className="flex items-center gap-2">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm"
          >
            Cancel
          </button>
        ) : null}
        {showSubmit ? (
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {label}
          </button>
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
      <ThemedFormPrimaryButton mode={mode} resourceLabel={resourceLabel} isPending={isPending} />
      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm"
        >
          Cancel
        </button>
      ) : null}
    </div>
  )
}
