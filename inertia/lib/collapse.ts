export function readCollapsed(key: string) {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(key) === 'collapsed'
  } catch {
    return false
  }
}

export function saveCollapsed(key: string, collapsed: boolean) {
  try {
    localStorage.setItem(key, collapsed ? 'collapsed' : 'open')
  } catch {
    // Keep the choice for this session if storage is unavailable.
  }
}
