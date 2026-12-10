import { useState } from 'react'
import FormInput from '~/ui/forms/FormInput'
import { emailFieldError } from '~/lib/field_validation'
import { useLogin } from './_hooks'
import { LoginSchema } from './_types'

export default function LoginPage() {
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false })
  const [attempted, setAttempted] = useState(false)
  const emailError = emailFieldError(email)
  const passwordError = password ? '' : 'Enter a password.'

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <form
        className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-6"
        onSubmit={async (event) => {
          event.preventDefault()
          setError('')
          setAttempted(true)
          const parsed = LoginSchema.safeParse({ email, password })
          if (!parsed.success || emailError || passwordError) {
            return
          }
          try {
            await login.mutateAsync(parsed.data)
            window.location.href = '/staff'
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Sign in failed')
          }
        }}
      >
        <FormInput
          label="Email"
          type="email"
          value={email}
          error={(touched.email || attempted) && emailError ? emailError : undefined}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, email: true }))}
        />
        <FormInput
          label="Password"
          type="password"
          value={password}
          error={(touched.password || attempted) && passwordError ? passwordError : undefined}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, password: true }))}
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          className="rounded-md bg-teal-700 px-4 py-2 text-sm text-white"
          disabled={login.isPending}
        >
          {login.isPending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
