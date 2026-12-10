import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Appointment from '#models/appointment'

export default class CalendarEntrySeeder extends BaseSeeder {
  async run() {
    const appointments = await Appointment.query().where((query) => {
      query.whereNull('kind').orWhere('kind', '')
    })

    for (const appointment of appointments) {
      appointment.kind = 'booking'
      appointment.isAllDay = Boolean(appointment.isAllDay)
      await appointment.save()
    }
  }
}
