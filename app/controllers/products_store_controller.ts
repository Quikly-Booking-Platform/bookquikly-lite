import type { HttpContext } from '@adonisjs/core/http'
import { productValidator } from '#validators/catalog_validator'
import CatalogService from '#services/catalog_service'

export default class ProductsStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(productValidator)
    return response.json({ data: await CatalogService.createProduct(auth.user!.businessId, payload) })
  }
}
