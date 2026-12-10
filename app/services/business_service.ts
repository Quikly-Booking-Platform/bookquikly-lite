import { Exception } from '@adonisjs/core/exceptions'
import BusinessRepository from '#repositories/business_repository'

export default class BusinessService {
  static async show(businessId: string) {
    const business = await BusinessRepository.find(businessId)
    if (!business) throw new Exception('Business not found', { status: 404 })
    const hours = await BusinessRepository.hours(businessId)
    const branch = await BusinessRepository.defaultBranch(businessId)
    return { business, hours, branch }
  }

  static async update(
    businessId: string,
    payload: {
      name: string
      timezone: string
      countryIso2: string
      currency: string
      logoPath?: string | null
    }
  ) {
    const business = await BusinessRepository.find(businessId)
    if (!business) throw new Exception('Business not found', { status: 404 })
    return BusinessRepository.update(business, {
      name: payload.name,
      timezone: payload.timezone,
      countryIso2: payload.countryIso2.toLowerCase(),
      currency: payload.currency.toUpperCase(),
      logoPath: payload.logoPath === undefined ? business.logoPath : payload.logoPath,
    })
  }

  static hours(businessId: string) {
    return BusinessRepository.hours(businessId)
  }

  static updateHours(
    businessId: string,
    hours: { weekday: number; opensAt: string; closesAt: string; isClosed: boolean }[]
  ) {
    return BusinessRepository.replaceHours(businessId, hours)
  }
}
