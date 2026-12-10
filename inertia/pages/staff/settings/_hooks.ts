import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { BusinessPayloadSchema, IntegrationsSchema } from './_types'

export function useBusiness() {
  return useQuery({
    queryKey: ['business'],
    queryFn: async () => BusinessPayloadSchema.parse(await api('/staff/api/business')),
  })
}

export function useIntegrations() {
  return useQuery({
    queryKey: ['integrations'],
    queryFn: async () => IntegrationsSchema.parse(await api('/staff/api/integrations')),
  })
}

export function useSaveBusiness() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: unknown) =>
      api('/staff/api/business', { method: 'PUT', body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['business'] }),
  })
}

export function useSaveHours() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (hours: unknown) =>
      api('/staff/api/hours', { method: 'PUT', body: JSON.stringify({ hours }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['business'] }),
  })
}

export function useSaveCalendarSettings() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: unknown) =>
      api('/staff/api/calendar-settings', { method: 'PUT', body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['business'] }),
  })
}

export function useSaveIntegrations() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: unknown) =>
      api('/staff/api/integrations', { method: 'PUT', body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['integrations'] }),
  })
}
