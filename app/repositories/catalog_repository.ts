import Service from '#models/service'

export default class CatalogRepository {
  static services(businessId: string, includeArchived = false) {
    const query = Service.query().where('business_id', businessId).orderBy('name', 'asc')
    if (!includeArchived) query.whereNull('archived_at')
    return query
  }

  static findService(id: string, businessId: string) {
    return Service.query().where('id', id).where('business_id', businessId).first()
  }

  static createService(payload: Partial<Service>) {
    return Service.create(payload)
  }
}
