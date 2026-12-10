import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { CustomerSchema } from './_types'

export function useCustomers() {
  return useQuery({
    queryKey: ['customers'],
    queryFn: async () => z.array(CustomerSchema).parse(await api('/staff/api/customers')),
  })
}

export function useSaveCustomer() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: Record<string, unknown> & { id?: string }) =>
      api(payload.id ? `/staff/api/customers/${payload.id}` : '/staff/api/customers', {
        method: payload.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['customers'] }),
  })
}

export function useArchiveCustomer() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api(`/staff/api/customers/${id}/archive`, { method: 'POST', body: '{}' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['customers'] }),
  })
}
