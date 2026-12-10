export function emailFieldError(value: string) {
  const email = value.trim()
  if (!email) return 'Enter an email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.'
  return ''
}

export function passwordFieldError(value: string, required = true) {
  if (!value) return required ? 'Enter a password.' : ''
  if (value.length < 8) return 'Password must be at least 8 characters.'
  if (value.length > 120) return 'Password must be 120 characters or fewer.'
  return ''
}

export function confirmPasswordError(password: string, confirm: string, required = true) {
  if (!password && !required) return ''
  if (!confirm) return 'Confirm your password.'
  if (password !== confirm) return 'Passwords do not match.'
  return ''
}
