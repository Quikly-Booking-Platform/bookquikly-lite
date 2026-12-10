import type { HttpContext } from '@adonisjs/core/http'
import BusinessService from '#services/business_service'

export default class BusinessShowController {
  async handle({ auth, response }: HttpContext) {
    return response.json({ data: await BusinessService.show(auth.user!.businessId) })
  }
}
