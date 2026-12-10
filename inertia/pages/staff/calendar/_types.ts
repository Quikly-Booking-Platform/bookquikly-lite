import { z } from 'zod'
export const AppointmentSchema = z.object({
  id: z.string(),
  staffId: z.string(),
  customerId: z.string().nullable(),
  serviceId: z.string().nullable(),
  startsAt: z.string(),
  durationMinutes: z.coerce.number(),
  status: z.string(),
  notes: z.string().nullable(),
  kind: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional(),
  isAllDay: z.union([z.boolean(), z.number()]).nullable().optional(),
  blockType: z.string().nullable().optional(),
})
