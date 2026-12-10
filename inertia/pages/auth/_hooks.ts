import { useMutation } from '@tanstack/react-query'
import { api } from '~/lib/api'

export function useLogin() {
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      api('/api/login', { method: 'POST', body: JSON.stringify(payload) }),
  })
}
