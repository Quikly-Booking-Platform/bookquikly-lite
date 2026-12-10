import vine from '@vinejs/vine'

export const invoiceValidator = vine.compile(
  vine.object({
    customerId: vine.string().uuid().optional().nullable(),
    appointmentId: vine.string().uuid().optional().nullable(),
    lines: vine
      .array(
        vine.object({
          description: vine.string().trim().minLength(1),
          quantity: vine.number().min(0.01),
          unitPrice: vine.number().min(0),
          taxRate: vine.number().min(0).optional(),
        })
      )
      .minLength(1),
  })
)

export const paymentValidator = vine.compile(
  vine.object({
    invoiceId: vine.string().uuid(),
    method: vine.enum(['cash', 'bank_transfer', 'stripe'] as const),
    amount: vine.number().min(0.01),
    stripePaymentIntentId: vine.string().optional(),
  })
)

export const taxValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(80),
    rate: vine.number().min(0),
    isDefault: vine.boolean().optional(),
  })
)
