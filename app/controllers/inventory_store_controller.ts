import type { HttpContext } from '@adonisjs/core/http'
import { stockValidator } from '#validators/catalog_validator'
import CatalogService from '#services/catalog_service'

export default class InventoryStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(stockValidator)
    return response.json({
      data: await CatalogService.adjustStock(auth.user!.businessId, payload.productId, payload.quantityDelta, payload.reason),
    })
  }
}
