import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { InventorySchema } from './_types'

export function useInventory() {
  return useQuery({
    queryKey: ['inventory'],
    queryFn: async () => InventorySchema.parse(await api('/staff/api/inventory')),
  })
}

export function useAdjustStock() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: { productId: string; quantityDelta: number; reason: string }) =>
      api('/staff/api/inventory', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['inventory'] })
      client.invalidateQueries({ queryKey: ['products'] })
    },
  })
}
