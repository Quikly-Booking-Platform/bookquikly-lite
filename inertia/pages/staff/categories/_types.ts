import { z } from 'zod'
export const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.union([z.boolean(), z.number()]),
})
export const CategoryListSchema = z.array(CategorySchema)
export type Category = z.infer<typeof CategorySchema>
