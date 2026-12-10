import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { SetupStatusSchema } from './_types'

export function useSetupStatus() {
  return useQuery({
    queryKey: ['setup-status'],
    queryFn: async () => SetupStatusSchema.parse(await api('/api/setup')),
  })
}

export function useCompleteSetup() {
  return useMutation({
    mutationFn: (payload: Record<string, string>) =>
      api('/api/setup', { method: 'POST', body: JSON.stringify(payload) }),
  })
}
