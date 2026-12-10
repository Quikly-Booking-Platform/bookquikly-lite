import { useQuery } from '@tanstack/react-query'
import { api } from '~/lib/api'
import { z } from 'zod'
import { PaymentSchema } from './_types'

export function usePayments() {
  return useQuery({
    queryKey: ['payments'],
    queryFn: async () => z.array(PaymentSchema).parse(await api('/staff/api/payments')),
  })
}
