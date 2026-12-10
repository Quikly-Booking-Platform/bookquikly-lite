import Staff from '#models/staff'

export default class StaffRepository {
  static count() {
    return Staff.query().count('* as total')
  }

  static countOwners() {
    return Staff.query().where('role', 'owner').count('* as total')
  }

  static findByEmail(email: string) {
    return Staff.query().where('email', email).first()
  }

  static findForBusiness(id: string, businessId: string) {
    return Staff.query().where('id', id).where('business_id', businessId).first()
  }

  static list(businessId: string) {
    return Staff.query().where('business_id', businessId).orderBy('full_name', 'asc')
  }

  static create(payload: Partial<Staff>) {
    return Staff.create(payload)
  }

  static async update(staff: Staff, payload: Partial<Staff>) {
    staff.merge(payload)
    await staff.save()
    return staff
  }
}
