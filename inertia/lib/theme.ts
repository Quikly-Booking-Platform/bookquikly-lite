export type Theme = 'light' | 'dark'

const storageKey = 'quikly-theme'

export function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Ignore storage access errors and fall back to the system preference.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    // The theme still applies for this session if storage is unavailable.
  }
  applyTheme(theme)
}

export function hasStoredTheme() {
  try {
    const stored = localStorage.getItem(storageKey)
    return stored === 'light' || stored === 'dark'
  } catch {
    return false
  }
}
