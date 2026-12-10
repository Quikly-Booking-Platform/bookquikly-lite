import { z } from 'zod'
export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string().nullable(),
  price: z.coerce.number(),
  taxRate: z.coerce.number(),
  stockQuantity: z.coerce.number(),
  isActive: z.union([z.boolean(), z.number()]),
})
