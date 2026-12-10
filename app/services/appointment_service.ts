import { Exception } from '@adonisjs/core/exceptions'
import AppointmentRepository from '#repositories/appointment_repository'
import CatalogRepository from '#repositories/catalog_repository'
import CustomerRepository from '#repositories/customer_repository'
import StaffRepository from '#repositories/staff_repository'
import BusinessRepository from '#repositories/business_repository'
import NotificationService from '#services/notification_service'

export default class AppointmentService {
  static list(businessId: string, from?: string, to?: string) {
    return AppointmentRepository.list(businessId, from, to)
  }

  static async create(
    businessId: string,
    payload: {
      staffId: string
      customerId: string
      serviceId: string
      startsAt: string
      durationMinutes?: number
      status?: string
      notes?: string | null
      notifyCustomer?: boolean
    }
  ) {
    const staff = await StaffRepository.findForBusiness(payload.staffId, businessId)
    if (!staff || !staff.isActive) throw new Exception('Staff member not found', { status: 404 })
    if (!staff.isBookable) {
      throw new Exception('This staff member cannot take appointments.', { status: 422 })
    }
    const customer = await CustomerRepository.find(payload.customerId, businessId)
    if (!customer) throw new Exception('Customer not found', { status: 404 })
    const service = await CatalogRepository.findService(payload.serviceId, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    const branch = await BusinessRepository.defaultBranch(businessId)
    if (!branch) throw new Exception('Default branch is missing.', { status: 422 })

    const appointment = await AppointmentRepository.create({
      businessId,
      branchId: branch.id,
      staffId: staff.id,
      customerId: customer.id,
      serviceId: service.id,
      startsAt: payload.startsAt,
      durationMinutes: payload.durationMinutes || service.durationMinutes,
      status: payload.status || 'booked',
      notes: payload.notes || null,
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

  static async update(
    id: string,
    businessId: string,
    payload: {
      staffId: string
      customerId: string
      serviceId: string
      startsAt: string
      durationMinutes?: number
      status?: string
      notes?: string | null
    }
  ) {
    const appointment = await AppointmentRepository.find(id, businessId)
    if (!appointment) throw new Exception('Appointment not found', { status: 404 })
    const staff = await StaffRepository.findForBusiness(payload.staffId, businessId)
    if (!staff) throw new Exception('Staff member not found', { status: 404 })
    if (!staff.isBookable && staff.id !== appointment.staffId) {
      throw new Exception('This staff member cannot take appointments.', { status: 422 })
    }
    const customer = await CustomerRepository.find(payload.customerId, businessId)
    if (!customer) throw new Exception('Customer not found', { status: 404 })
    const service = await CatalogRepository.findService(payload.serviceId, businessId)
    if (!service) throw new Exception('Service not found', { status: 404 })
    appointment.merge({
      staffId: staff.id,
      customerId: customer.id,
      serviceId: service.id,
      startsAt: payload.startsAt,
      durationMinutes: payload.durationMinutes || appointment.durationMinutes,
      status: payload.status || appointment.status,
      notes: payload.notes ?? appointment.notes,
    })
    await appointment.save()
    return appointment
  }

  static async cancel(id: string, businessId: string) {
    const appointment = await AppointmentRepository.find(id, businessId)
    if (!appointment) throw new Exception('Appointment not found', { status: 404 })
    appointment.status = 'cancelled'
    await appointment.save()
    return appointment
  }
}
