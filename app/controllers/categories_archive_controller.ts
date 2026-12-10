import type { HttpContext } from '@adonisjs/core/http'
import { idParamValidator } from '#validators/settings_validator'
import CatalogService from '#services/catalog_service'

export default class CategoriesArchiveController {
  async handle({ auth, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    return response.json({ data: await CatalogService.archiveCategory(id, auth.user!.businessId) })
  }
}
