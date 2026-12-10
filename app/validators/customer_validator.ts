import vine from '@vinejs/vine'

export const customerValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(1).maxLength(120),
    email: vine.string().trim().email().optional().nullable(),
    phone: vine.string().trim().maxLength(40).optional().nullable(),
    notes: vine.string().trim().optional().nullable(),
  })
)

export const customerQueryValidator = vine.compile(
  vine.object({
    q: vine.string().trim().optional(),
  })
)
