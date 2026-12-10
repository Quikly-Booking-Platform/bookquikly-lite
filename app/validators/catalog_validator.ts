import vine from '@vinejs/vine'

export const serviceValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(120),
    durationMinutes: vine.number().positive(),
    price: vine.number().min(0),
    taxRate: vine.number().min(0).optional(),
    description: vine.string().trim().optional().nullable(),
    imagePath: vine.string().trim().optional().nullable(),
    isPublic: vine.boolean().optional(),
    introPriceEnabled: vine.boolean().optional(),
    introPrice: vine.number().min(0).optional().nullable(),
    isActive: vine.boolean().optional(),
  })
)

export const listQueryValidator = vine.compile(
  vine.object({
    q: vine.string().trim().optional(),
    archived: vine.string().optional(),
  })
)
