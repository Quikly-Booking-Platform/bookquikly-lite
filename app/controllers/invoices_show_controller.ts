import type { HttpContext } from '@adonisjs/core/http'
import { idParamValidator } from '#validators/settings_validator'
import BillingService from '#services/billing_service'

export default class InvoicesShowController {
  async handle({ auth, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    return response.json({ data: await BillingService.showInvoice(id, auth.user!.businessId) })
  }
}
