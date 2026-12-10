import type { HttpContext } from '@adonisjs/core/http'
import SettingsService from '#services/settings_service'

export default class IntegrationsShowController {
  async handle({ auth, response }: HttpContext) {
    return response.json({ data: await SettingsService.publicIntegrations(auth.user!.businessId) })
  }
}
