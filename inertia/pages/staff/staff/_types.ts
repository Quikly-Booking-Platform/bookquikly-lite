import { z } from 'zod'
export const StaffSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  role: z.enum(['owner', 'team']),
  isActive: z.union([z.boolean(), z.number()]),
})
