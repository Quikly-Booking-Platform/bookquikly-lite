import Appointment from '#models/appointment'

export default class AppointmentRepository {
  static list(businessId: string, from?: string, to?: string) {
    const query = Appointment.query()
      .where('business_id', businessId)
      .whereNot('status', 'cancelled')
      .orderBy('starts_at', 'asc')
    if (from) query.where('starts_at', '>=', from)
    if (to) query.where('starts_at', '<=', to)
    return query
  }

  static find(id: string, businessId: string) {
    return Appointment.query().where('id', id).where('business_id', businessId).first()
  }

  static create(payload: Partial<Appointment>) {
    return Appointment.create(payload)
  }

  static cancelledBlocks(businessId: string) {
    return Appointment.query()
      .where('business_id', businessId)
      .where('kind', 'block')
      .where('status', 'cancelled')
  }

  static deleteBlockGroups(businessId: string, groupIds: string[]) {
    return Appointment.query()
      .where('business_id', businessId)
      .where('kind', 'block')
      .whereIn('block_group_id', groupIds)
      .delete()
  }

  static deleteCancelled(businessId: string) {
    return Appointment.query()
      .where('business_id', businessId)
      .where('status', 'cancelled')
      .delete()
  }

  static upcoming(businessId: string, from: string, to: string) {
    return Appointment.query()
      .where('business_id', businessId)
      .where('status', 'booked')
      .where('starts_at', '>=', from)
      .where('starts_at', '<=', to)
  }
}
