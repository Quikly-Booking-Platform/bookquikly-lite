import type { HttpContext } from '@adonisjs/core/http'
import { hoursValidator } from '#validators/settings_validator'
import BusinessService from '#services/business_service'

export default class HoursUpdateController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(hoursValidator)
    return response.json({
      data: await BusinessService.updateHours(auth.user!.businessId, payload.hours),
    })
  }
}
