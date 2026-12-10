import Customer from '#models/customer'

export default class CustomerRepository {
  static list(businessId: string, term?: string) {
    const query = Customer.query()
      .where('business_id', businessId)
      .whereNull('archived_at')
      .orderBy('full_name', 'asc')
    if (term) {
      const like = `%${term.toLowerCase()}%`
      query.where((builder) => {
        builder
          .whereRaw('LOWER(full_name) LIKE ?', [like])
          .orWhereRaw('LOWER(email) LIKE ?', [like])
      })
    }
    return query
  }

  static find(id: string, businessId: string) {
    return Customer.query().where('id', id).where('business_id', businessId).first()
  }

  static create(payload: Partial<Customer>) {
    return Customer.create(payload)
  }
}
