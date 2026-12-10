import vine from '@vinejs/vine'

export const businessValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(120),
    timezone: vine.string().trim().minLength(1),
    countryIso2: vine.string().trim().fixedLength(2),
    currency: vine.string().trim().fixedLength(3),
  })
)

export const calendarSettingsValidator = vine.compile(
  vine.object({
    slotMinutes: vine.number().optional(),
    weekStartsOn: vine.number().min(0).max(6).optional(),
    bookingGapMinutes: vine.number().min(0).optional(),
    bookingEmailDelayMinutes: vine.number().min(0).optional(),
    defaultView: vine.enum(['day', '3day', 'week', 'month', 'agenda'] as const).optional(),
    scheduleMode: vine.enum(['staff', 'service'] as const).optional(),
    hoursPadding: vine.number().min(0).max(6).optional(),
    showTimezone: vine.boolean().optional(),
    hideStaffWithoutSchedule: vine.boolean().optional(),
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
    smtpHost: vine.string().trim().optional().nullable(),
    smtpPort: vine.string().trim().optional().nullable(),
    smtpUsername: vine.string().trim().optional().nullable(),
    smtpPassword: vine.string().optional().nullable(),
    smtpFrom: vine.string().trim().optional().nullable(),
    twilioSid: vine.string().trim().optional().nullable(),
    twilioToken: vine.string().optional().nullable(),
    twilioFrom: vine.string().trim().optional().nullable(),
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
