import type { HttpContext } from '@adonisjs/core/http'
import { categoryValidator } from '#validators/catalog_validator'
import { idParamValidator } from '#validators/settings_validator'
import CatalogService from '#services/catalog_service'

export default class CategoriesUpdateController {
  async handle({ auth, request, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    const payload = await request.validateUsing(categoryValidator)
    return response.json({ data: await CatalogService.updateCategory(id, auth.user!.businessId, payload) })
  }
}
