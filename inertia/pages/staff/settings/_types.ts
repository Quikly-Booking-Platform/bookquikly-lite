import { z } from 'zod'

export const BusinessPayloadSchema = z.object({
  business: z.object({
    name: z.string(),
    timezone: z.string(),
    countryIso2: z.string(),
    currency: z.string(),
    logoPath: z.string().nullable().optional(),
  }),
  hours: z.array(z.object({
    weekday: z.coerce.number(),
    opensAt: z.string(),
    closesAt: z.string(),
    isClosed: z.union([z.boolean(), z.number()]),
  })),
})

export const IntegrationsSchema = z.object({
  emailEnabled: z.boolean(),
  smsEnabled: z.boolean(),
  stripeEnabled: z.boolean(),
  smtpHost: z.string(),
  smtpPort: z.string(),
  smtpUsername: z.string(),
  smtpPasswordSet: z.boolean(),
  smtpFrom: z.string(),
  twilioSid: z.string(),
  twilioTokenSet: z.boolean(),
  twilioFrom: z.string(),
  stripePublishableKey: z.string(),
  stripeSecretSet: z.boolean(),
})
