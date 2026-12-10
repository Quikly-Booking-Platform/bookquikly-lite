import type { HttpContext } from '@adonisjs/core/http'
import { staffValidator } from '#validators/staff_validator'
import { idParamValidator } from '#validators/settings_validator'
import StaffService from '#services/staff_service'

export default class StaffUpdateController {
  async handle({ auth, request, params, response }: HttpContext) {
    const { id } = await idParamValidator.validate(params)
    const payload = await request.validateUsing(staffValidator)
    const row = await StaffService.update(id, auth.user!.businessId, payload)
    return response.json({ data: { id: row.id } })
  }
}
