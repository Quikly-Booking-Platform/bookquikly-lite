import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { ProductSchema } from './_types'

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => z.array(ProductSchema).parse(await api('/staff/api/products')),
  })
}

export function useSaveProduct() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: Record<string, unknown> & { id?: string }) =>
      api(payload.id ? `/staff/api/products/${payload.id}` : '/staff/api/products', {
        method: payload.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['products'] })
      client.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export function useArchiveProduct() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api(`/staff/api/products/${id}/archive`, { method: 'POST', body: '{}' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['products'] }),
  })
}
