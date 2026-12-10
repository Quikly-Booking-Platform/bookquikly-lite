import type { HttpContext } from '@adonisjs/core/http'
import { appointmentValidator } from '#validators/appointment_validator'
import { idParamValidator } from '#validators/settings_validator'
import AppointmentService from '#services/appointment_service'

export default class AppointmentsUpdateController {
  async handle({ auth, request, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    const payload = await request.validateUsing(appointmentValidator)
    return response.json({
      data: await AppointmentService.update(id, auth.user!.businessId, payload),
    })
  }
}
