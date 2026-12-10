import vine from '@vinejs/vine'

export const businessValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(120),
    timezone: vine.string().trim().minLength(1),
    countryIso2: vine.string().trim().fixedLength(2),
    currency: vine.string().trim().fixedLength(3),
    logoPath: vine.string().optional().nullable(),
  })
)

export const hoursValidator = vine.compile(
  vine.object({
    hours: vine.array(
      vine.object({
        weekday: vine.number().min(0).max(6),
        opensAt: vine.string(),
        closesAt: vine.string(),
        isClosed: vine.boolean(),
      })
    ),
  })
)

export const integrationsValidator = vine.compile(
  vine.object({
    emailEnabled: vine.boolean(),
    smsEnabled: vine.boolean(),
    stripeEnabled: vine.boolean(),
    smtpHost: vine.string().trim().optional().nullable(),
    smtpPort: vine.string().trim().optional().nullable(),
    smtpUsername: vine.string().trim().optional().nullable(),
    smtpPassword: vine.string().optional().nullable(),
    smtpFrom: vine.string().trim().optional().nullable(),
    twilioSid: vine.string().trim().optional().nullable(),
    twilioToken: vine.string().optional().nullable(),
    twilioFrom: vine.string().trim().optional().nullable(),
    stripePublishableKey: vine.string().trim().optional().nullable(),
    stripeSecretKey: vine.string().trim().optional().nullable(),
  })
)

export const sendMessageValidator = vine.compile(
  vine.object({
    channel: vine.enum(['email', 'sms'] as const),
    recipient: vine.string().trim().minLength(1),
    subject: vine.string().trim().optional(),
    body: vine.string().trim().minLength(1),
  })
)

export const idParamValidator = vine.compile(
  vine.object({
    id: vine.string().uuid(),
  })
)
