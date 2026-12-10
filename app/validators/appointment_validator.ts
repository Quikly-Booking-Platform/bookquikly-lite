import vine from '@vinejs/vine'

export const appointmentValidator = vine.compile(
  vine.object({
    kind: vine.enum(['booking', 'task', 'block'] as const).optional(),
    staffId: vine.string().uuid(),
    customerId: vine.string().uuid().optional().nullable(),
    serviceId: vine.string().uuid().optional().nullable(),
    startsAt: vine.string().trim().minLength(1),
    endsAt: vine.string().trim().optional().nullable(),
    endDate: vine.string().trim().optional().nullable(),
    durationMinutes: vine.number().min(1).optional(),
    status: vine
      .enum(['booked', 'completed', 'cancelled', 'no-show', 'arrived'] as const)
      .optional(),
    notes: vine.string().trim().optional().nullable(),
    title: vine.string().trim().optional().nullable(),
    isAllDay: vine.boolean().optional(),
    blockType: vine
      .enum([
        'blocked',
        'lunch',
        'meeting',
        'workshop',
        'travel',
        'out_of_office',
        'admin_tasks',
        'others',
      ] as const)
      .optional()
      .nullable(),
    notifyCustomer: vine.boolean().optional(),
  })
)

export const appointmentQueryValidator = vine.compile(
  vine.object({
    from: vine.string().optional(),
    to: vine.string().optional(),
  })
)
