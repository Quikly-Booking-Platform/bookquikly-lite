import vine from '@vinejs/vine'

export const appointmentValidator = vine.compile(
  vine.object({
    staffId: vine.string().uuid(),
    customerId: vine.string().uuid(),
    serviceId: vine.string().uuid(),
    startsAt: vine.string().trim().minLength(1),
    durationMinutes: vine.number().min(1).optional(),
    status: vine
      .enum(['booked', 'completed', 'cancelled', 'no-show', 'arrived'] as const)
      .optional(),
    notes: vine.string().trim().optional().nullable(),
    notifyCustomer: vine.boolean().optional(),
  })
)

export const appointmentQueryValidator = vine.compile(
  vine.object({
    from: vine.string().optional(),
    to: vine.string().optional(),
  })
)
