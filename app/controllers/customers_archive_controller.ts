import type { HttpContext } from '@adonisjs/core/http'
import { idParamValidator } from '#validators/settings_validator'
import CustomerService from '#services/customer_service'

export default class CustomersArchiveController {
  async handle({ auth, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    return response.json({ data: await CustomerService.archive(id, auth.user!.businessId) })
  }
}
