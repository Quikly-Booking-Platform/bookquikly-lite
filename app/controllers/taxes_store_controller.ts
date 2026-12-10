import type { HttpContext } from '@adonisjs/core/http'
import { taxValidator } from '#validators/billing_validator'
import BillingService from '#services/billing_service'

export default class TaxesStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(taxValidator)
    return response.json({ data: await BillingService.createTax(auth.user!.businessId, payload) })
  }
}
