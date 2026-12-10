import { z } from 'zod'
export const InventorySchema = z.object({
  products: z.array(z.object({ id: z.string(), name: z.string(), stockQuantity: z.coerce.number() })),
  movements: z.array(z.object({ id: z.string(), productId: z.string(), quantityDelta: z.coerce.number(), reason: z.string() })),
})
