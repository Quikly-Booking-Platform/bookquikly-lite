import type { HttpContext } from '@adonisjs/core/http'
import { integrationsValidator } from '#validators/settings_validator'
import SettingsService from '#services/settings_service'

export default class IntegrationsUpdateController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(integrationsValidator)
    return response.json({
      data: await SettingsService.updateIntegrations(auth.user!.businessId, payload as any),
    })
  }
}
