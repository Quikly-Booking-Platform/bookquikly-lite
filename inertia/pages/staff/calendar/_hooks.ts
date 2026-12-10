import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { AppointmentSchema } from './_types'

export function useAppointments() {
  return useQuery({
    queryKey: ['appointments'],
    queryFn: async () => z.array(AppointmentSchema).parse(await api('/staff/api/appointments')),
  })
}

export function useSaveAppointment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: Record<string, unknown> & { id?: string }) =>
      api(payload.id ? `/staff/api/appointments/${payload.id}` : '/staff/api/appointments', {
        method: payload.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['appointments'] }),
  })
}

export function useCancelAppointment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api(`/staff/api/appointments/${id}`, { method: 'DELETE' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['appointments'] }),
  })
}

export function useInvoiceAppointment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api(`/staff/api/appointments/${id}/invoice`, { method: 'POST', body: '{}' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['invoices'] }),
  })
}
