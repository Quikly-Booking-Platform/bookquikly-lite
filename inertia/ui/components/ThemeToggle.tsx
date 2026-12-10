import { useEffect, useState } from 'react'
import { applyTheme, hasStoredTheme, readTheme, saveTheme, type Theme } from '~/lib/theme'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    const current = readTheme()
    applyTheme(current)
    setTheme(current)

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    function onSystemChange() {
      if (hasStoredTheme()) return
      const next = readTheme()
      applyTheme(next)
      setTheme(next)
    }
    media.addEventListener('change', onSystemChange)
    return () => media.removeEventListener('change', onSystemChange)
  }, [])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className="theme-toggle fixed right-4 bottom-4 z-50 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 shadow-sm"
      aria-label={`Switch to ${nextTheme} mode`}
      onClick={() => {
        saveTheme(nextTheme)
        setTheme(nextTheme)
      }}
    >
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
