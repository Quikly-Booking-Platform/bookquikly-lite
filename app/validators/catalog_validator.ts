import vine from '@vinejs/vine'

export const categoryValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(120),
    isActive: vine.boolean().optional(),
  })
)

export const serviceValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(120),
    categoryId: vine.string().uuid().optional().nullable(),
    durationMinutes: vine.number().min(1),
    price: vine.number().min(0),
    taxRate: vine.number().min(0).optional(),
    isActive: vine.boolean().optional(),
  })
)

export const productValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(120),
    sku: vine.string().trim().optional().nullable(),
    price: vine.number().min(0),
    taxRate: vine.number().min(0).optional(),
    stockQuantity: vine.number().optional(),
    imagePath: vine.string().optional().nullable(),
    isActive: vine.boolean().optional(),
  })
)

export const stockValidator = vine.compile(
  vine.object({
    productId: vine.string().uuid(),
    quantityDelta: vine.number(),
    reason: vine.string().trim().minLength(1).maxLength(200),
  })
)

export const listQueryValidator = vine.compile(
  vine.object({
    q: vine.string().trim().optional(),
    archived: vine.string().optional(),
  })
)
