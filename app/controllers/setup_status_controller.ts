import type { HttpContext } from '@adonisjs/core/http'
import SetupService from '#services/setup_service'

export default class SetupStatusController {
  async handle({ response }: HttpContext) {
    return response.json({
      data: {
        needsSetup: await SetupService.needsSetup(),
        dataDir: await SetupService.dataLocation(),
      },
    })
  }
}
