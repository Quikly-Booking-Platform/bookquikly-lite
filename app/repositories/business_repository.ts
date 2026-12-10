import Business from '#models/business'
import Branch from '#models/branch'
import BusinessHour from '#models/business_hour'
import Tax from '#models/tax'

export default class BusinessRepository {
  static first() {
    return Business.query().first()
  }

  static countBranches(businessId: string) {
    return Branch.query().where('business_id', businessId).count('* as total')
  }

  static countHours(businessId: string) {
    return BusinessHour.query().where('business_id', businessId).count('* as total')
  }

  static countTaxes(businessId: string) {
    return Tax.query().where('business_id', businessId).count('* as total')
  }

  static find(id: string) {
    return Business.find(id)
  }

  static create(payload: Partial<Business>) {
    return Business.create(payload)
  }

  static async update(business: Business, payload: Partial<Business>) {
    business.merge(payload)
    await business.save()
    return business
  }

  static createBranch(payload: Partial<Branch>) {
    return Branch.create(payload)
  }

  static defaultBranch(businessId: string) {
    return Branch.query().where('business_id', businessId).where('is_default', true).first()
  }

  static createHour(payload: Partial<BusinessHour>) {
    return BusinessHour.create(payload)
  }

  static hours(businessId: string) {
    return BusinessHour.query().where('business_id', businessId).orderBy('weekday', 'asc')
  }

  static async replaceHours(businessId: string, rows: Partial<BusinessHour>[]) {
    await BusinessHour.query().where('business_id', businessId).delete()
    for (const row of rows) {
      await BusinessHour.create({ ...row, businessId })
    }
    return this.hours(businessId)
  }

  static createTax(payload: Partial<Tax>) {
    return Tax.create(payload)
  }

  static taxes(businessId: string) {
    return Tax.query().where('business_id', businessId).orderBy('name', 'asc')
  }

  static findTax(id: string, businessId: string) {
    return Tax.query().where('id', id).where('business_id', businessId).first()
  }
}
