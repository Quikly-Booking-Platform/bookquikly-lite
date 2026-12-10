import type { HttpContext } from '@adonisjs/core/http'
import { customerQueryValidator } from '#validators/customer_validator'
import CustomerService from '#services/customer_service'

export default class CustomersListController {
  async handle({ auth, request, response }: HttpContext) {
    const query = await request.validateUsing(customerQueryValidator)
    return response.json({ data: await CustomerService.list(auth.user!.businessId, query.q) })
  }
}
