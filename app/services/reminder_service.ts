import { DateTime } from 'luxon'
import AppointmentRepository from '#repositories/appointment_repository'
import CustomerRepository from '#repositories/customer_repository'
import BusinessRepository from '#repositories/business_repository'
import NotificationService from '#services/notification_service'

export default class ReminderService {
  static timer: NodeJS.Timeout | null = null

  static start() {
    if (this.timer) return
    this.timer = setInterval(() => {
      this.run().catch(() => undefined)
    }, 60_000)
  }

  static async run() {
    const business = await BusinessRepository.first()
    if (!business || (!business.emailEnabled && !business.smsEnabled)) return
    const from = DateTime.now().toISO()
    const to = DateTime.now().plus({ hours: 24 }).toISO()
    if (!from || !to) return
    const appointments = await AppointmentRepository.upcoming(business.id, from, to)
    for (const appointment of appointments) {
      if ((appointment.kind && appointment.kind !== 'booking') || !appointment.customerId) continue
      const customer = await CustomerRepository.find(appointment.customerId, business.id)
      if (!customer) continue
      const body = `Reminder: you have a booking at ${appointment.startsAt}.`
      if (business.emailEnabled && customer.email) {
        await NotificationService.sendEmail(business.id, customer.email, 'Booking reminder', body)
      }
      if (business.smsEnabled && customer.phone) {
        await NotificationService.sendSms(business.id, customer.phone, body)
      }
      appointment.status = 'reminded'
      await appointment.save()
    }
  }
}
