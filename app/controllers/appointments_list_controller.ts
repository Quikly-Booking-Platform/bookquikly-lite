import type { HttpContext } from '@adonisjs/core/http'
import { appointmentQueryValidator } from '#validators/appointment_validator'
import AppointmentService from '#services/appointment_service'

export default class AppointmentsListController {
  async handle({ auth, request, response }: HttpContext) {
    const query = await request.validateUsing(appointmentQueryValidator)
    return response.json({
      data: await AppointmentService.list(auth.user!.businessId, query.from, query.to),
    })
  }
}
