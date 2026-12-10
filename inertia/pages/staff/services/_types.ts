import { z } from 'zod'
export const ServiceSchema = z.object({
  id: z.string(),
  name: z.string(),
  categoryId: z.string().nullable(),
  durationMinutes: z.coerce.number(),
  price: z.coerce.number(),
  taxRate: z.coerce.number(),
  description: z.string().nullable().optional(),
  imagePath: z.string().nullable().optional(),
  isPublic: z.union([z.boolean(), z.number()]).optional(),
  introPriceEnabled: z.union([z.boolean(), z.number()]).optional(),
  introPrice: z.coerce.number().nullable().optional(),
  isActive: z.union([z.boolean(), z.number()]),
})
export type Service = z.infer<typeof ServiceSchema>
