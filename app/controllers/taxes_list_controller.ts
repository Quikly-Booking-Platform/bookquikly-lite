import type { HttpContext } from '@adonisjs/core/http'
import BillingService from '#services/billing_service'

export default class TaxesListController {
  async handle({ auth, response }: HttpContext) {
    return response.json({ data: await BillingService.listTaxes(auth.user!.businessId) })
  }
}
