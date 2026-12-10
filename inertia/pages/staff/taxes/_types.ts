import { z } from 'zod'
export const TaxSchema = z.object({
  id: z.string(),
  name: z.string(),
  rate: z.coerce.number(),
  isDefault: z.union([z.boolean(), z.number()]),
})
