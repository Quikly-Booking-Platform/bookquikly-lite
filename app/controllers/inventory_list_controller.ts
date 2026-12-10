import type { HttpContext } from '@adonisjs/core/http'
import CatalogService from '#services/catalog_service'

export default class InventoryListController {
  async handle({ auth, response }: HttpContext) {
    const businessId = auth.user!.businessId
    return response.json({
      data: {
        products: await CatalogService.listProducts(businessId),
        movements: await CatalogService.movements(businessId),
      },
    })
  }
}
