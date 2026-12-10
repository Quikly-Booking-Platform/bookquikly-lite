type Props = {
  mode: 'create' | 'edit'
  resourceLabel: string
  isPending?: boolean
  onCancel?: () => void
}

export function ThemedFormPrimaryButton({ mode, resourceLabel, isPending }: Omit<Props, 'onCancel'>) {
  const label = isPending ? (mode === 'create' ? 'Creating...' : 'Saving...') : mode === 'create' ? `Create ${resourceLabel}` : 'Save changes'
  return (
    <button type="submit" disabled={isPending} className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
      {label}
    </button>
  )
}

export default function ThemedFormActionButtons({ mode, resourceLabel, isPending, onCancel }: Props) {
  return (
    <div className="flex items-center gap-2">
      <ThemedFormPrimaryButton mode={mode} resourceLabel={resourceLabel} isPending={isPending} />
      {onCancel ? (
        <button type="button" onClick={onCancel} className="rounded-md border border-gray-300 px-4 py-2 text-sm">
          Cancel
        </button>
      ) : null}
    </div>
  )
}
