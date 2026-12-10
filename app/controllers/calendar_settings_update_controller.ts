import type { HttpContext } from '@adonisjs/core/http'
import { calendarSettingsValidator } from '#validators/settings_validator'
import CalendarSettingsService from '#services/calendar_settings_service'

export default class CalendarSettingsUpdateController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(calendarSettingsValidator)
    return response.json({
      data: await CalendarSettingsService.update(auth.user!.businessId, payload),
    })
  }
}
