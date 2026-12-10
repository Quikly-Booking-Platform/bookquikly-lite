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
})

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
