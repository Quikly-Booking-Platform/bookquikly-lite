import { z } from 'zod'
export const AppointmentSchema = z.object({
  id: z.string(),
  staffId: z.string(),
  customerId: z.string(),
  serviceId: z.string(),
  startsAt: z.string(),
  durationMinutes: z.coerce.number(),
  status: z.string(),
  notes: z.string().nullable(),
})
