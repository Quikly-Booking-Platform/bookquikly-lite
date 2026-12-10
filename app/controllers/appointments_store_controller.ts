import type { HttpContext } from '@adonisjs/core/http'
import { appointmentValidator } from '#validators/appointment_validator'
import AppointmentService from '#services/appointment_service'

export default class AppointmentsStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(appointmentValidator)
    return response.json({ data: await AppointmentService.create(auth.user!.businessId, payload) })
  }
}
