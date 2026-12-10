import { Exception } from '@adonisjs/core/exceptions'
import StaffRepository from '#repositories/staff_repository'
import SetupService from '#services/setup_service'

export default class StaffService {
  static list(businessId: string) {
    return StaffRepository.list(businessId)
  }

  static async create(
    businessId: string,
    payload: {
      fullName: string
      email: string
      password?: string
      role: 'owner' | 'team'
      isActive?: boolean
    }
  ) {
    if (!payload.password) {
      throw new Exception('Password is required for a new staff member.', { status: 422 })
    }
    const existing = await StaffRepository.findByEmail(payload.email.toLowerCase())
    if (existing) {
      throw new Exception('That email is already in use.', { status: 422 })
    }
    const branch = await SetupService.ensureInitialSetup(businessId)
    if (!branch) throw new Exception('Default branch is missing.', { status: 422 })
    return StaffRepository.create({
      businessId,
      branchId: branch.id,
      fullName: payload.fullName,
      email: payload.email.toLowerCase(),
      password: payload.password,
      role: payload.role,
      isActive: payload.isActive ?? true,
    })
  }

  static async update(
    id: string,
    businessId: string,
    payload: {
      fullName: string
      email: string
      password?: string
      role: 'owner' | 'team'
      isActive?: boolean
    }
  ) {
    const staff = await StaffRepository.findForBusiness(id, businessId)
    if (!staff) throw new Exception('Staff member not found', { status: 404 })
    staff.fullName = payload.fullName
    staff.email = payload.email.toLowerCase()
    staff.role = payload.role
    staff.isActive = payload.isActive ?? staff.isActive
    if (payload.password) staff.password = payload.password
    await staff.save()
    return staff
  }
}
