import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'
import CustomerRepository from '#repositories/customer_repository'

export default class CustomerService {
  static list(businessId: string, term?: string) {
    return CustomerRepository.list(businessId, term)
  }

  static async show(id: string, businessId: string) {
    const customer = await CustomerRepository.find(id, businessId)
    if (!customer) throw new Exception('Customer not found', { status: 404 })
    return customer
  }

  static create(
    businessId: string,
    payload: {
      fullName: string
      email?: string | null
      phone?: string | null
      notes?: string | null
    }
  ) {
    return CustomerRepository.create({ businessId, ...payload })
  }

  static async update(
    id: string,
    businessId: string,
    payload: {
      fullName: string
      email?: string | null
      phone?: string | null
      notes?: string | null
    }
  ) {
    const customer = await this.show(id, businessId)
    customer.merge(payload)
    await customer.save()
    return customer
  }

  static async archive(id: string, businessId: string) {
    const customer = await this.show(id, businessId)
    customer.archivedAt = DateTime.now().toISO()
    await customer.save()
    return customer
  }
}
