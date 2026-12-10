import type { HttpContext } from '@adonisjs/core/http'
import { invoiceValidator } from '#validators/billing_validator'
import BillingService from '#services/billing_service'

export default class InvoicesStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(invoiceValidator)
    return response.json({ data: await BillingService.createInvoice(auth.user!.businessId, payload) })
  }
}
