import vine from '@vinejs/vine'

export const staffValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(1).maxLength(120),
    email: vine.string().trim().email(),
    password: vine.string().minLength(8).optional(),
    role: vine.enum(['owner', 'team'] as const),
    isActive: vine.boolean().optional(),
  })
)
