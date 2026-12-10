import type { HttpContext } from '@adonisjs/core/http'
import StaffService from '#services/staff_service'

function parseSchedule(value: string | null) {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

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
        jobTitle: row.jobTitle,
        bio: row.bio,
        phone: row.phone,
        phoneCode: row.phoneCode,
        color: row.color || '111827',
        isBookable: row.isBookable,
        branchId: row.branchId,
        schedule: parseSchedule(row.scheduleJson),
      })),
    })
  }
}
