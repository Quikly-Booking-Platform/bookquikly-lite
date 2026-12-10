import { createPortal } from 'react-dom'

type Props = {
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  pending?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel = 'Keep booking',
  pending = false,
  onConfirm,
  onCancel,
}: Props) {
  return createPortal(
    <div
      className="gcal-confirm-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        className="gcal-confirm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <h2 id="confirm-dialog-title">{title}</h2>
        <p>{message}</p>
        <div className="gcal-confirm-actions">
          <button type="button" className="gcal-confirm-cancel" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="gcal-confirm-danger"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? 'Cancelling...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
