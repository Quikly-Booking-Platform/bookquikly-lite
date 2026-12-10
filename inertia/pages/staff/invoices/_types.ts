import { z } from 'zod'
export const InvoiceSchema = z.object({
  id: z.string(),
  number: z.string(),
  status: z.string(),
  total: z.coerce.number(),
  customerId: z.string().nullable(),
})
