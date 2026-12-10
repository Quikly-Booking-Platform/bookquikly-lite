import type { HttpContext } from '@adonisjs/core/http'
import CatalogService from '#services/catalog_service'

export default class CategoriesListController {
  async handle({ auth, response }: HttpContext) {
    const staff = auth.user!
    return response.json({ data: await CatalogService.listCategories(staff.businessId) })
  }
}
