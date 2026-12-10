import { Exception } from '@adonisjs/core/exceptions'
import StaffRepository from '#repositories/staff_repository'
import SetupService from '#services/setup_service'

type ScheduleDay = {
  weekday: number
  isClosed: boolean
  ranges: { opensAt: string; closesAt: string }[]
}

type StaffPayload = {
  fullName: string
  email: string
  password?: string
  role: 'owner' | 'team'
  isActive?: boolean
  jobTitle: string
  bio?: string | null
  phone: string
  phoneCode: string
  color: string
  isBookable?: boolean
  schedule?: ScheduleDay[]
}

function scheduleText(schedule?: ScheduleDay[]) {
  return schedule ? JSON.stringify(schedule) : null
}

async function branchIdFor(businessId: string) {
  const branch = await SetupService.ensureInitialSetup(businessId)
  if (!branch) throw new Exception('Default branch is missing.', { status: 422 })
  return branch.id
}

export default class StaffService {
  static list(businessId: string) {
    return StaffRepository.list(businessId)
  }

  static async create(businessId: string, payload: StaffPayload) {
    if (!payload.password) {
      throw new Exception('Password is required for a new staff member.', { status: 422 })
    }
    const existing = await StaffRepository.findByEmail(payload.email.toLowerCase())
    if (existing) {
      throw new Exception('That email is already in use.', { status: 422 })
    }
    return StaffRepository.create({
      businessId,
      branchId: await branchIdFor(businessId),
      fullName: payload.fullName,
      email: payload.email.toLowerCase(),
      password: payload.password,
      role: payload.role,
      isActive: payload.isActive ?? true,
      jobTitle: payload.jobTitle,
      bio: payload.bio || null,
      phone: payload.phone,
      phoneCode: payload.phoneCode,
      color: payload.color.toLowerCase(),
      isBookable: payload.isBookable ?? true,
      scheduleJson: scheduleText(payload.schedule),
    })
  }

  static async update(id: string, businessId: string, payload: StaffPayload) {
    const staff = await StaffRepository.findForBusiness(id, businessId)
    if (!staff) throw new Exception('Staff member not found', { status: 404 })
    const existing = await StaffRepository.findByEmail(payload.email.toLowerCase())
    if (existing && existing.id !== staff.id) {
      throw new Exception('That email is already in use.', { status: 422 })
    }
    staff.fullName = payload.fullName
    staff.email = payload.email.toLowerCase()
    staff.role = payload.role
    staff.isActive = payload.isActive ?? staff.isActive
    staff.jobTitle = payload.jobTitle
    staff.bio = payload.bio || null
    staff.phone = payload.phone
    staff.phoneCode = payload.phoneCode
    staff.color = payload.color.toLowerCase()
    staff.isBookable = payload.isBookable ?? staff.isBookable
    staff.branchId = await branchIdFor(businessId)
    if (payload.schedule) staff.scheduleJson = scheduleText(payload.schedule)
    if (payload.password) staff.password = payload.password
    await staff.save()
    return staff
  }
}
