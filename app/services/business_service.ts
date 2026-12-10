import { Exception } from '@adonisjs/core/exceptions'
import BusinessRepository from '#repositories/business_repository'
import CalendarSettingsService from '#services/calendar_settings_service'

export default class BusinessService {
  static async show(businessId: string) {
    const business = await BusinessRepository.find(businessId)
    if (!business) throw new Exception('Business not found', { status: 404 })
    const hours = await BusinessRepository.hours(businessId)
    const branch = await BusinessRepository.defaultBranch(businessId)
    const branches = await BusinessRepository.listBranches(businessId)
    const calendar = await CalendarSettingsService.show(businessId)
    return { business, hours, branch, branches, calendar }
  }

  static async update(
    businessId: string,
    payload: {
      name: string
      timezone: string
      countryIso2: string
      currency: string
    }
  ) {
    const business = await BusinessRepository.find(businessId)
    if (!business) throw new Exception('Business not found', { status: 404 })
    return BusinessRepository.update(business, {
      name: payload.name,
      timezone: payload.timezone,
      countryIso2: payload.countryIso2.toLowerCase(),
      currency: payload.currency.toUpperCase(),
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
