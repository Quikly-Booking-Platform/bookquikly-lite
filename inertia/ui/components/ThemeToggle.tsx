import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { applyTheme, hasStoredTheme, readTheme, saveTheme, type Theme } from '~/lib/theme'

export function ThemeSync() {
  useEffect(() => {
    applyTheme(readTheme())
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    function onSystemChange() {
      if (hasStoredTheme()) return
      applyTheme(readTheme())
    }
    media.addEventListener('change', onSystemChange)
    return () => media.removeEventListener('change', onSystemChange)
  }, [])

  return null
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    setTheme(readTheme())
  }, [])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className="theme-toggle inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-800"
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === 'dark'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      onClick={() => {
        saveTheme(nextTheme)
        setTheme(nextTheme)
      }}
    >
      <FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} className="h-5 w-5" />
    </button>
  )
}
