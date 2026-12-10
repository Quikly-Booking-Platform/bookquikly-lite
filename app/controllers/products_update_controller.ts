import type { HttpContext } from '@adonisjs/core/http'
import { productValidator } from '#validators/catalog_validator'
import { idParamValidator } from '#validators/settings_validator'
import CatalogService from '#services/catalog_service'

export default class ProductsUpdateController {
  async handle({ auth, request, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    const payload = await request.validateUsing(productValidator)
    return response.json({ data: await CatalogService.updateProduct(id, auth.user!.businessId, payload) })
  }
}
