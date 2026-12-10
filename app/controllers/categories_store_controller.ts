import type { HttpContext } from '@adonisjs/core/http'
import { categoryValidator } from '#validators/catalog_validator'
import CatalogService from '#services/catalog_service'

export default class CategoriesStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(categoryValidator)
    return response.json({ data: await CatalogService.createCategory(auth.user!.businessId, payload) })
  }
}
