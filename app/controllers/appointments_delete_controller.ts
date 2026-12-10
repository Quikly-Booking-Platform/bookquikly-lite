import type { HttpContext } from '@adonisjs/core/http'
import { idParamValidator } from '#validators/settings_validator'
import AppointmentService from '#services/appointment_service'

export default class AppointmentsDeleteController {
  async handle({ auth, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    return response.json({ data: await AppointmentService.cancel(id, auth.user!.businessId) })
  }
}
