import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { ServiceSchema } from './_types'

export function useServices() {
  return useQuery({
    queryKey: ['services'],
    queryFn: async () => z.array(ServiceSchema).parse(await api('/staff/api/services')),
  })
}

export function useSaveService() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: Record<string, unknown> & { id?: string }) =>
      api(payload.id ? `/staff/api/services/${payload.id}` : '/staff/api/services', {
        method: payload.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['services'] }),
  })
}

export function useArchiveService() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api(`/staff/api/services/${id}/archive`, { method: 'POST', body: '{}' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['services'] }),
  })
}
