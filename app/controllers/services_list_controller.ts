import type { HttpContext } from '@adonisjs/core/http'
import CatalogService from '#services/catalog_service'

export default class ServicesListController {
  async handle({ auth, response }: HttpContext) {
    return response.json({ data: await CatalogService.listServices(auth.user!.businessId) })
  }
}
