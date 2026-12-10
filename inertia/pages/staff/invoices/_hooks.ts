import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { InvoiceSchema } from './_types'

export function useInvoices() {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: async () => z.array(InvoiceSchema).parse(await api('/staff/api/invoices')),
  })
}

export function useCreateInvoice() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: unknown) => api('/staff/api/invoices', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['invoices'] }),
  })
}

export function useMarkPaid() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api(`/staff/api/invoices/${id}/mark-paid`, { method: 'POST', body: '{}' }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['invoices'] })
      client.invalidateQueries({ queryKey: ['payments'] })
    },
  })
}

export function useRecordPayment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (payload: unknown) => api('/staff/api/payments', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['invoices'] })
      client.invalidateQueries({ queryKey: ['payments'] })
    },
  })
}
