import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { StaffSchema } from './_types'

export function useStaffList() {
  return useQuery({
    queryKey: ['staff'],
    queryFn: async () => z.array(StaffSchema).parse(await api('/staff/api/staff')),
  })
}

export function useSaveStaff() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: Record<string, unknown> & { id?: string }) =>
      api(payload.id ? `/staff/api/staff/${payload.id}` : '/staff/api/staff', {
        method: payload.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['staff'] }),
  })
}
