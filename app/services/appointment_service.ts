import { randomUUID } from 'node:crypto'
import { Exception } from '@adonisjs/core/exceptions'
import AppointmentRepository from '#repositories/appointment_repository'
import CatalogRepository from '#repositories/catalog_repository'
import CustomerRepository from '#repositories/customer_repository'
import StaffRepository from '#repositories/staff_repository'
import BusinessRepository from '#repositories/business_repository'
import NotificationService from '#services/notification_service'
import CalendarSettingsService from '#services/calendar_settings_service'
import type Appointment from '#models/appointment'

const pendingUpdateEmails = new Map<string, ReturnType<typeof setTimeout>>()

const BLOCK_LABELS: Record<string, string> = {
  blocked: 'Blocked',
  lunch: 'Lunch',
  meeting: 'Meeting',
  workshop: 'Workshop',
  travel: 'Travel',
  out_of_office: 'Out Of Office (OOO)',
  admin_tasks: 'Admin Tasks',
  others: 'Others',
}

type AppointmentPayload = {
  kind?: 'booking' | 'task' | 'block'
  staffId: string
  customerId?: string | null
  serviceId?: string | null
  startsAt: string
  endsAt?: string | null
  endDate?: string | null
  durationMinutes?: number
  status?: string
  notes?: string | null
  title?: string | null
  isAllDay?: boolean
  blockType?: string | null
  notifyCustomer?: boolean
}

function appointmentTime(value: string) {
  return new Date(value).getTime()
}

function minutesBetween(startsAt: string, endsAt: string) {
  return Math.max(1, Math.round((appointmentTime(endsAt) - appointmentTime(startsAt)) / 60_000))
}

function addDays(startsAt: string, days: number) {
  const date = new Date(startsAt)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

function dayCount(startsAt: string, endDate?: string | null) {
  if (!endDate) return 1
  const start = new Date(startsAt)
  const end = new Date(`${endDate}T00:00:00`)
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate())
  const days = Math.round((endDay.getTime() - startDay.getTime()) / 86_400_000) + 1
  if (days < 1) {
    throw new Exception('End date must be on or after the start date.', { status: 422 })
  }
  return days
}

async function assertBookingGap(
  businessId: string,
  staffId: string,
  startsAt: string,
  durationMinutes: number,
  ignoreId?: string
) {
  const settings = await CalendarSettingsService.show(businessId)
  const gap = settings.bookingGapMinutes * 60_000
  const start = appointmentTime(startsAt)
  const end = start + durationMinutes * 60_000
  const rows = await AppointmentRepository.list(businessId)
  const conflict = rows.find((row) => {
    if (row.id === ignoreId || row.staffId !== staffId || row.status === 'cancelled') return false
    const otherStart = appointmentTime(row.startsAt)
    const otherEnd = otherStart + Number(row.durationMinutes || 0) * 60_000
    return start < otherEnd + gap && end + gap > otherStart
  })
  if (conflict) {
    throw new Exception('This time overlaps another booking or the booking gap.', { status: 422 })
  }
}

function queueUpdateEmail(appointmentId: string, delayMinutes: number, send: () => Promise<void>) {
  const existing = pendingUpdateEmails.get(appointmentId)
  if (existing) clearTimeout(existing)
  const timer = setTimeout(() => {
    pendingUpdateEmails.delete(appointmentId)
    void send()
  }, delayMinutes * 60_000)
  pendingUpdateEmails.set(appointmentId, timer)
}

async function requireStaff(staffId: string, businessId: string) {
  const staff = await StaffRepository.findForBusiness(staffId, businessId)
  if (!staff || !staff.isActive) throw new Exception('Staff member not found', { status: 404 })
  return staff
}

async function requireBranch(businessId: string) {
  const branch = await BusinessRepository.defaultBranch(businessId)
  if (!branch) throw new Exception('Default branch is missing.', { status: 422 })
  return branch
}

function taskTimes(payload: AppointmentPayload) {
  const title = payload.title?.trim()
  if (!title) throw new Exception('Enter a task title.', { status: 422 })
  if (payload.isAllDay) {
    const start = new Date(payload.startsAt)
    start.setHours(0, 0, 0, 0)
    const end = new Date(start)
    end.setHours(23, 59, 0, 0)
    return {
      title,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      durationMinutes: minutesBetween(start.toISOString(), end.toISOString()),
    }
  }
  if (!payload.endsAt) throw new Exception('Choose a start and end time.', { status: 422 })
  if (appointmentTime(payload.endsAt) <= appointmentTime(payload.startsAt)) {
    throw new Exception('End time must be after start time.', { status: 422 })
  }
  return {
    title,
    startsAt: payload.startsAt,
    endsAt: payload.endsAt,
    durationMinutes: minutesBetween(payload.startsAt, payload.endsAt),
  }
}

function blockTimes(payload: AppointmentPayload) {
  if (!payload.endsAt) throw new Exception('Choose a start and end time.', { status: 422 })
  if (appointmentTime(payload.endsAt) <= appointmentTime(payload.startsAt)) {
    throw new Exception('End time must be after start time.', { status: 422 })
  }
  const blockType = payload.blockType || 'blocked'
  return {
    title: BLOCK_LABELS[blockType] || 'Blocked',
    blockType,
    startsAt: payload.startsAt,
    endsAt: payload.endsAt,
    durationMinutes: minutesBetween(payload.startsAt, payload.endsAt),
  }
}

export default class AppointmentService {
  static async list(businessId: string, from?: string, to?: string) {
    await this.removeCancelledBlockSeries(businessId)
    return AppointmentRepository.list(businessId, from, to)
  }

  static async removeCancelledBlockSeries(businessId: string) {
    const cancelled = await AppointmentRepository.cancelledBlocks(businessId)
    const groupIds = [
      ...new Set(
        cancelled.map((row) => row.blockGroupId).filter((id): id is string => Boolean(id))
      ),
    ]
    if (groupIds.length) {
      await AppointmentRepository.deleteBlockGroups(businessId, groupIds)
    }
    await AppointmentRepository.deleteCancelled(businessId)
  }

  static async create(businessId: string, payload: AppointmentPayload) {
    const kind = payload.kind || 'booking'
    if (kind === 'task') return this.createTask(businessId, payload)
    if (kind === 'block') return this.createBlock(businessId, payload)
    return this.createBooking(businessId, payload)
  }

  static async createBooking(businessId: string, payload: AppointmentPayload) {
    if (!payload.customerId || !payload.serviceId) {
      throw new Exception('Choose a customer, service, and staff member.', { status: 422 })
    }
    const staff = await requireStaff(payload.staffId, businessId)
    const customer = await CustomerRepository.find(payload.customerId, businessId)
    if (!customer) throw new Exception('Customer not found', { status: 404 })
    const service = await CatalogRepository.findService(payload.serviceId, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    const branch = await requireBranch(businessId)
    const durationMinutes = Number(payload.durationMinutes) || Number(service.durationMinutes) || 30
    await assertBookingGap(businessId, staff.id, payload.startsAt, durationMinutes)

    const appointment = await AppointmentRepository.create({
      businessId,
      branchId: branch.id,
      staffId: staff.id,
      customerId: customer.id,
      serviceId: service.id,
      startsAt: payload.startsAt,
      durationMinutes,
      status: payload.status || 'booked',
      notes: payload.notes || null,
      kind: 'booking',
      title: null,
      endsAt: null,
      isAllDay: false,
      blockType: null,
    })

    if (payload.notifyCustomer !== false) {
      const message = `Your booking for ${service.name} is confirmed for ${payload.startsAt}.`
      if (customer.email) {
        await NotificationService.sendEmail(
          businessId,
          customer.email,
          'Booking confirmed',
          message
        )
      }
      if (customer.phone) {
        await NotificationService.sendSms(businessId, customer.phone, message)
      }
    }

    return appointment
  }

  static async createTask(businessId: string, payload: AppointmentPayload) {
    const staff = await requireStaff(payload.staffId, businessId)
    const branch = await requireBranch(businessId)
    const times = taskTimes(payload)
    let customerId: string | null = null
    if (payload.customerId) {
      const customer = await CustomerRepository.find(payload.customerId, businessId)
      if (!customer) throw new Exception('Customer not found', { status: 404 })
      customerId = customer.id
    }
    await assertBookingGap(businessId, staff.id, times.startsAt, times.durationMinutes)
    return AppointmentRepository.create({
      businessId,
      branchId: branch.id,
      staffId: staff.id,
      customerId,
      serviceId: null,
      startsAt: times.startsAt,
      durationMinutes: times.durationMinutes,
      status: payload.status || 'booked',
      notes: payload.notes || null,
      kind: 'task',
      title: times.title,
      endsAt: times.endsAt,
      isAllDay: Boolean(payload.isAllDay),
      blockType: null,
    })
  }

  static async createBlock(businessId: string, payload: AppointmentPayload) {
    const staff = await requireStaff(payload.staffId, businessId)
    const branch = await requireBranch(businessId)
    const times = blockTimes(payload)
    const days = dayCount(payload.startsAt, payload.endDate)
    const blockGroupId = randomUUID()
    let created: Appointment | null = null
    for (let index = 0; index < days; index += 1) {
      const startsAt = index === 0 ? times.startsAt : addDays(times.startsAt, index)
      const endsAt = index === 0 ? times.endsAt : addDays(times.endsAt, index)
      await assertBookingGap(businessId, staff.id, startsAt, times.durationMinutes)
      created = await AppointmentRepository.create({
        businessId,
        branchId: branch.id,
        staffId: staff.id,
        customerId: null,
        serviceId: null,
        startsAt,
        durationMinutes: times.durationMinutes,
        status: 'booked',
        notes: payload.notes || null,
        kind: 'block',
        title: times.title,
        endsAt,
        isAllDay: false,
        blockType: times.blockType,
        blockGroupId,
      })
    }
    return created
  }

  static async update(id: string, businessId: string, payload: AppointmentPayload) {
    const appointment = await AppointmentRepository.find(id, businessId)
    if (!appointment) throw new Exception('Appointment not found', { status: 404 })
    const kind = appointment.kind || payload.kind || 'booking'
    if (kind === 'task') return this.updateTask(appointment, businessId, payload)
    if (kind === 'block') return this.updateBlock(appointment, businessId, payload)
    return this.updateBooking(appointment, businessId, payload)
  }

  static async updateBooking(
    appointment: Appointment,
    businessId: string,
    payload: AppointmentPayload
  ) {
    if (!payload.customerId || !payload.serviceId) {
      throw new Exception('Choose a customer, service, and staff member.', { status: 422 })
    }
    const staff = await StaffRepository.findForBusiness(payload.staffId, businessId)
    if (!staff || !staff.isActive) throw new Exception('Staff member not found', { status: 404 })
    const customer = await CustomerRepository.find(payload.customerId, businessId)
    if (!customer) throw new Exception('Customer not found', { status: 404 })
    const service = await CatalogRepository.findService(payload.serviceId, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    const serviceChanged = service.id !== appointment.serviceId
    const durationMinutes = serviceChanged
      ? Number(payload.durationMinutes) || Number(service.durationMinutes) || 30
      : Number(payload.durationMinutes) || Number(appointment.durationMinutes) || 30
    await assertBookingGap(businessId, staff.id, payload.startsAt, durationMinutes, appointment.id)
    appointment.merge({
      staffId: staff.id,
      customerId: customer.id,
      serviceId: service.id,
      startsAt: payload.startsAt,
      durationMinutes,
      status: payload.status || appointment.status,
      notes: payload.notes ?? appointment.notes,
      kind: 'booking',
    })
    await appointment.save()
    const settings = await CalendarSettingsService.show(businessId)
    if (customer.email) {
      queueUpdateEmail(appointment.id, settings.bookingEmailDelayMinutes, async () => {
        await NotificationService.sendEmail(
          businessId,
          customer.email!,
          'Booking updated',
          `Your booking for ${service.name} was updated to ${appointment.startsAt}.`
        )
      })
    }
    return appointment
  }

  static async updateTask(
    appointment: Appointment,
    businessId: string,
    payload: AppointmentPayload
  ) {
    const staff = await requireStaff(payload.staffId, businessId)
    const times = taskTimes(payload)
    let customerId: string | null = null
    if (payload.customerId) {
      const customer = await CustomerRepository.find(payload.customerId, businessId)
      if (!customer) throw new Exception('Customer not found', { status: 404 })
      customerId = customer.id
    }
    await assertBookingGap(
      businessId,
      staff.id,
      times.startsAt,
      times.durationMinutes,
      appointment.id
    )
    appointment.merge({
      staffId: staff.id,
      customerId,
      serviceId: null,
      startsAt: times.startsAt,
      durationMinutes: times.durationMinutes,
      status: payload.status || appointment.status,
      notes: payload.notes ?? appointment.notes,
      kind: 'task',
      title: times.title,
      endsAt: times.endsAt,
      isAllDay: Boolean(payload.isAllDay),
      blockType: null,
    })
    await appointment.save()
    return appointment
  }

  static async updateBlock(
    appointment: Appointment,
    businessId: string,
    payload: AppointmentPayload
  ) {
    const staff = await requireStaff(payload.staffId, businessId)
    const times = blockTimes(payload)
    await assertBookingGap(
      businessId,
      staff.id,
      times.startsAt,
      times.durationMinutes,
      appointment.id
    )
    appointment.merge({
      staffId: staff.id,
      customerId: null,
      serviceId: null,
      startsAt: times.startsAt,
      durationMinutes: times.durationMinutes,
      status: payload.status || appointment.status,
      notes: payload.notes ?? appointment.notes,
      kind: 'block',
      title: times.title,
      endsAt: times.endsAt,
      isAllDay: false,
      blockType: times.blockType,
    })
    await appointment.save()
    return appointment
  }

  static async cancel(id: string, businessId: string) {
    const appointment = await AppointmentRepository.find(id, businessId)
    if (!appointment) throw new Exception('Appointment not found', { status: 404 })
    if ((appointment.kind || 'booking') === 'block') {
      if (appointment.blockGroupId) {
        await AppointmentRepository.deleteBlockGroups(businessId, [appointment.blockGroupId])
      } else {
        await appointment.delete()
      }
      return appointment
    }
    await appointment.delete()
    return appointment
  }
}
