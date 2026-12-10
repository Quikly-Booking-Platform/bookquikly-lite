import type { HttpContext } from '@adonisjs/core/http'
import { customerValidator } from '#validators/customer_validator'
import CustomerService from '#services/customer_service'

export default class CustomersStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(customerValidator)
    return response.json({ data: await CustomerService.create(auth.user!.businessId, payload) })
  }
}
