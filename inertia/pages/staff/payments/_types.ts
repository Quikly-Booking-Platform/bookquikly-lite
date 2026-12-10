import { z } from 'zod'
export const PaymentSchema = z.object({
  id: z.string(),
  invoiceId: z.string(),
  method: z.string(),
  amount: z.coerce.number(),
  status: z.string(),
})
