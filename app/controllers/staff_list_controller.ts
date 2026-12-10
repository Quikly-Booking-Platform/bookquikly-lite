import type { HttpContext } from '@adonisjs/core/http'
import StaffService from '#services/staff_service'

export default class StaffListController {
  async handle({ auth, response }: HttpContext) {
    const rows = await StaffService.list(auth.user!.businessId)
    return response.json({
      data: rows.map((row) => ({
        id: row.id,
        fullName: row.fullName,
        email: row.email,
        role: row.role,
        isActive: row.isActive,
      })),
    })
  }
}
