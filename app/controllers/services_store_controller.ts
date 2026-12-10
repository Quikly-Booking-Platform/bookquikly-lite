import type { HttpContext } from '@adonisjs/core/http'
import { serviceValidator } from '#validators/catalog_validator'
import CatalogService from '#services/catalog_service'

export default class ServicesStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(serviceValidator)
    return response.json({
      data: await CatalogService.createService(auth.user!.businessId, payload),
    })
  }
}
