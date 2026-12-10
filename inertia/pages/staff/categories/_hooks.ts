import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { CategoryListSchema } from './_types'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => CategoryListSchema.parse(await api('/staff/api/categories')),
  })
}

export function useSaveCategory() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: { id?: string; name: string; isActive: boolean }) =>
      api(payload.id ? `/staff/api/categories/${payload.id}` : '/staff/api/categories', {
        method: payload.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['categories'] }),
  })
}

export function useArchiveCategory() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api(`/staff/api/categories/${id}/archive`, { method: 'POST', body: '{}' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['categories'] }),
  })
}
