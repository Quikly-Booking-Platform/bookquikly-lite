import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { TaxSchema } from './_types'

export function useTaxes() {
  return useQuery({
    queryKey: ['taxes'],
    queryFn: async () => z.array(TaxSchema).parse(await api('/staff/api/taxes')),
  })
}

export function useCreateTax() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: unknown) => api('/staff/api/taxes', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['taxes'] }),
  })
}
