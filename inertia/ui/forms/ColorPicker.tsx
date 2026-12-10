import { useEffect, useRef, useState } from 'react'
import { SketchPicker } from 'react-color'

function hexColor(value: string) {
  const hex = value.replace('#', '').trim()
  return /^[0-9a-fA-F]{6}$/.test(hex) ? `#${hex}` : '#111827'
}

export default function ColorPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (hex: string) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const color = hexColor(value)

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <div className="relative inline-flex items-center gap-2" ref={rootRef}>
      <button
        type="button"
        className="cursor-pointer rounded-md border border-gray-300 px-3 py-1.5 text-sm"
        onClick={() => setOpen((current) => !current)}
      >
        Pick Color
      </button>
      <span
        className="inline-block h-6 w-6 rounded-sm border border-gray-200"
        style={{ background: color }}
      />
      {open ? (
        <div className="absolute left-0 top-full z-20 mt-2">
          <SketchPicker
            color={color}
            disableAlpha
            onChange={(next) => onChange(next.hex.replace('#', '').toLowerCase())}
          />
        </div>
      ) : null}
    </div>
  )
}
