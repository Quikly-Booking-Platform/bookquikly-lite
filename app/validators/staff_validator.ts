import vine from '@vinejs/vine'

const scheduleDay = vine.object({
  weekday: vine.number().min(0).max(6),
  isClosed: vine.boolean(),
  ranges: vine.array(
    vine.object({
      opensAt: vine.string().trim(),
      closesAt: vine.string().trim(),
    })
  ),
})

export const staffValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(1).maxLength(120),
    email: vine.string().trim().email(),
    password: vine.string().minLength(8).optional(),
    role: vine.enum(['owner', 'team'] as const),
    isActive: vine.boolean().optional(),
    jobTitle: vine.string().trim().minLength(1).maxLength(120),
    bio: vine.string().nullable().optional(),
    phone: vine.string().trim().minLength(1).maxLength(40),
    phoneCode: vine.string().trim().minLength(1).maxLength(8),
    color: vine
      .string()
      .trim()
      .regex(/^[0-9a-fA-F]{6}$/),
    isBookable: vine.boolean().optional(),
    schedule: vine.array(scheduleDay).optional(),
  })
)
