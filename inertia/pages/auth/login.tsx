import { useState } from 'react'
import { router } from '@inertiajs/react'
import FormInput from '~/ui/forms/FormInput'
import { emailFieldError } from '~/lib/field_validation'
import { toastError } from '~/ui/components/Toast'
import { useLogin } from './_hooks'
import { LoginSchema } from './_types'
import QuiklyMarkIcon from '~/ui/components/QuiklyMarkIcon'

export default function LoginPage() {
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState({ email: false, password: false })
  const [attempted, setAttempted] = useState(false)
  const emailError = emailFieldError(email)
  const passwordError = password ? '' : 'Enter a password.'

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="mb-4 flex items-center gap-3">
        <QuiklyMarkIcon size={40} />
        <h1 className="text-2xl font-semibold">Sign in</h1>
      </div>
      <form
        className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-6"
        onSubmit={async (event) => {
          event.preventDefault()
          setAttempted(true)
          const parsed = LoginSchema.safeParse({ email, password })
          if (!parsed.success || emailError || passwordError) {
            return
          }
          try {
            await login.mutateAsync(parsed.data)
            router.visit('/staff/calendar')
          } catch (err) {
            toastError(err, 'Sign in failed')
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
