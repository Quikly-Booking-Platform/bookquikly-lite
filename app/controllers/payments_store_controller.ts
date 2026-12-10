import type { HttpContext } from '@adonisjs/core/http'
import { paymentValidator } from '#validators/billing_validator'
import BillingService from '#services/billing_service'

export default class PaymentsStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(paymentValidator)
    return response.json({ data: await BillingService.recordPayment(auth.user!.businessId, payload) })
  }
}
