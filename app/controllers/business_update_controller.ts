import type { HttpContext } from '@adonisjs/core/http'
import { businessValidator } from '#validators/settings_validator'
import BusinessService from '#services/business_service'

export default class BusinessUpdateController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(businessValidator)
    return response.json({ data: await BusinessService.update(auth.user!.businessId, payload) })
  }
}
