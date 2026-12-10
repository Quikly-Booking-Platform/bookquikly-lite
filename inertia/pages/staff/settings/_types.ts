import { z } from 'zod'

export const BusinessPayloadSchema = z.object({
  business: z.object({
    name: z.string(),
    timezone: z.string(),
    countryIso2: z.string(),
    currency: z.string(),
  }),
  hours: z.array(
    z.object({
      weekday: z.coerce.number(),
      opensAt: z.string(),
      closesAt: z.string(),
      isClosed: z.union([z.boolean(), z.number()]),
    })
  ),
  branch: z
    .object({
      id: z.string(),
      name: z.string(),
    })
    .nullable()
    .optional(),
  branches: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
      })
    )
    .optional(),
  calendar: z
    .object({
      slotMinutes: z.coerce.number(),
      weekStartsOn: z.coerce.number(),
      bookingGapMinutes: z.coerce.number(),
      bookingEmailDelayMinutes: z.coerce.number(),
      defaultView: z.enum(['day', '3day', 'week', 'month', 'agenda']),
      scheduleMode: z.enum(['staff', 'service']),
      hoursPadding: z.coerce.number(),
      showTimezone: z.union([z.boolean(), z.number()]),
      hideStaffWithoutSchedule: z.union([z.boolean(), z.number()]),
    })
    .optional(),
})

export type CalendarSettings = NonNullable<z.infer<typeof BusinessPayloadSchema>['calendar']>

export const IntegrationsSchema = z.object({
  emailEnabled: z.boolean(),
  smsEnabled: z.boolean(),
  smtpHost: z.string(),
  smtpPort: z.string(),
  smtpUsername: z.string(),
  smtpPasswordSet: z.boolean(),
  smtpFrom: z.string(),
  twilioSid: z.string(),
  twilioTokenSet: z.boolean(),
  twilioFrom: z.string(),
})
