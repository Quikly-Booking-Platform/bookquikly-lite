import type { HttpContext } from '@adonisjs/core/http'
import { customerValidator } from '#validators/customer_validator'
import { idParamValidator } from '#validators/settings_validator'
import CustomerService from '#services/customer_service'

export default class CustomersUpdateController {
  async handle({ auth, request, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    const payload = await request.validateUsing(customerValidator)
    return response.json({ data: await CustomerService.update(id, auth.user!.businessId, payload) })
  }
}
