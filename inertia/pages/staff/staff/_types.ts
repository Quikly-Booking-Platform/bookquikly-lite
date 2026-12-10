import { z } from 'zod'

export const StaffScheduleSchema = z.object({
  weekday: z.coerce.number(),
  isClosed: z.union([z.boolean(), z.number()]),
  ranges: z.array(
    z.object({
      opensAt: z.string(),
      closesAt: z.string(),
    })
  ),
})

export const StaffSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  role: z.enum(['owner', 'team']),
  isActive: z.union([z.boolean(), z.number()]),
  jobTitle: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  phoneCode: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  isBookable: z.union([z.boolean(), z.number()]).nullable().optional(),
  branchId: z.string().nullable().optional(),
  schedule: z.array(StaffScheduleSchema).optional(),
})
