import vine from '@vinejs/vine'

export const setupValidator = vine.compile(
  vine.object({
    businessName: vine.string().trim().minLength(1).maxLength(120),
    timezone: vine.string().trim().minLength(1).maxLength(80),
    countryIso2: vine.string().trim().fixedLength(2),
    currency: vine.string().trim().fixedLength(3),
    ownerName: vine.string().trim().minLength(1).maxLength(120),
    ownerEmail: vine.string().trim().email(),
    ownerPassword: vine.string().minLength(8).maxLength(120),
    smtpHost: vine.string().trim().optional(),
    smtpPort: vine.string().trim().optional(),
    smtpUsername: vine.string().trim().optional(),
    smtpPassword: vine.string().optional(),
    smtpFrom: vine.string().trim().optional(),
    twilioSid: vine.string().trim().optional(),
    twilioToken: vine.string().optional(),
    twilioFrom: vine.string().trim().optional(),
    stripePublishableKey: vine.string().trim().optional(),
    stripeSecretKey: vine.string().trim().optional(),
  })
)
