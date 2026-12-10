import type { HttpContext } from '@adonisjs/core/http'
import { serviceValidator } from '#validators/catalog_validator'
import { idParamValidator } from '#validators/settings_validator'
import CatalogService from '#services/catalog_service'

export default class ServicesUpdateController {
  async handle({ auth, request, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    const payload = await request.validateUsing(serviceValidator)
    return response.json({
      data: await CatalogService.updateService(id, auth.user!.businessId, payload),
    })
  }
}
