import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faCircleExclamation,
  faCircleInfo,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'

type ToastKind = 'success' | 'error' | 'info'

type ToastItem = {
  id: number
  kind: ToastKind
  message: string
}

const toastStyles: Record<ToastKind, string> = {
  success: 'border-green-600 bg-green-600 text-white',
  error: 'border-red-600 bg-red-600 text-white',
  info: 'border-[#111827] bg-[#111827] text-white',
}

const toastIcons = {
  success: faCheck,
  error: faCircleExclamation,
  info: faCircleInfo,
}

let nextId = 1
let items: ToastItem[] = []
const listeners = new Set<(next: ToastItem[]) => void>()

function emit() {
  for (const listener of listeners) listener(items)
}

function dismiss(id: number) {
  items = items.filter((item) => item.id !== id)
  emit()
}

function push(kind: ToastKind, message: string) {
  const text = message.trim()
  if (!text) return
  const id = nextId++
  items = [...items, { id, kind, message: text }]
  emit()
  window.setTimeout(() => dismiss(id), 4000)
}

export const toast = {
  success(message: string) {
    push('success', message)
  },
  error(message: string) {
    push('error', message)
  },
  info(message: string) {
    push('info', message)
  },
}

export function toastError(error: unknown, fallback: string) {
  toast.error(error instanceof Error && error.message ? error.message : fallback)
}

export function ToastHost() {
  const [toasts, setToasts] = useState<ToastItem[]>(items)

  useEffect(() => {
    listeners.add(setToasts)
    setToasts(items)
    return () => {
      listeners.delete(setToasts)
    }
  }, [])

  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[10050] flex w-[min(calc(100%-2rem),22rem)] flex-col gap-2">
      {toasts.map((item) => (
        <div
          key={item.id}
          role={item.kind === 'error' ? 'alert' : 'status'}
          className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm shadow-lg ${toastStyles[item.kind]}`}
        >
          <FontAwesomeIcon icon={toastIcons[item.kind]} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p className="min-w-0 flex-1">{item.message}</p>
          <button
            type="button"
            aria-label="Dismiss"
            className="shrink-0 opacity-70 hover:opacity-100"
            onClick={() => dismiss(item.id)}
          >
            <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
