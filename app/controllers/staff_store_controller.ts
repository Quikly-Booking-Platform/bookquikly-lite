import type { HttpContext } from '@adonisjs/core/http'
import { staffValidator } from '#validators/staff_validator'
import StaffService from '#services/staff_service'

export default class StaffStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(staffValidator)
    const row = await StaffService.create(auth.user!.businessId, payload)
    return response.json({ data: { id: row.id } })
  }
}
