import type { HttpContext } from '@adonisjs/core/http'
import BillingService from '#services/billing_service'

export default class PaymentsListController {
  async handle({ auth, response }: HttpContext) {
    return response.json({ data: await BillingService.listPayments(auth.user!.businessId) })
  }
}
