import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import StaffRepository from '#repositories/staff_repository'
import BusinessRepository from '#repositories/business_repository'
import CatalogRepository from '#repositories/catalog_repository'
import SettingsService from '#services/settings_service'

type SetupPayload = {
  businessName: string
  timezone: string
  countryIso2: string
  currency: string
  ownerName: string
  ownerEmail: string
  ownerPassword: string
  smtpHost?: string
  smtpPort?: string
  smtpUsername?: string
  smtpPassword?: string
  smtpFrom?: string
  twilioSid?: string
  twilioToken?: string
  twilioFrom?: string
  stripePublishableKey?: string
  stripeSecretKey?: string
}

function totalOf(rows: Array<{ $extras: { total?: number | string } }>) {
  return Number(rows[0]?.$extras.total || 0)
}

export default class SetupService {
  static async needsSetup() {
    const owners = totalOf(await StaffRepository.countOwners())
    if (owners === 0) return true
    const staff = totalOf(await StaffRepository.count())
    return staff === 0
  }

  static async ensureInitialSetup(businessId: string) {
    let branch = await BusinessRepository.defaultBranch(businessId)
    if (!branch) {
      branch = await BusinessRepository.createBranch({
        businessId,
        name: 'Main',
        isDefault: true,
      })
    }

    if (totalOf(await BusinessRepository.countTaxes(businessId)) === 0) {
      await BusinessRepository.createTax({
        businessId,
        name: 'GST',
        rate: 15,
        isDefault: true,
      })
    }

    if (totalOf(await CatalogRepository.countCategories(businessId)) === 0) {
      await CatalogRepository.createCategory({
        businessId,
        name: 'General',
        isActive: true,
      })
    }

    if (totalOf(await BusinessRepository.countHours(businessId)) === 0) {
      for (let weekday = 0; weekday <= 6; weekday++) {
        await BusinessRepository.createHour({
          businessId,
          weekday,
          opensAt: '09:00',
          closesAt: '17:00',
          isClosed: weekday === 0 || weekday === 6,
        })
      }
    }

    return branch
  }

  static async complete(payload: SetupPayload) {
    if (!(await this.needsSetup())) {
      throw new Exception('Setup is already complete.', { status: 422 })
    }

    const business = await BusinessRepository.create({
      name: payload.businessName,
      timezone: payload.timezone,
      countryIso2: payload.countryIso2.toLowerCase(),
      currency: payload.currency.toUpperCase(),
      emailEnabled: false,
      smsEnabled: false,
      stripeEnabled: false,
    })

    const branch = await BusinessRepository.createBranch({
      businessId: business.id,
      name: 'Main',
      isDefault: true,
    })

    const owner = await StaffRepository.create({
      businessId: business.id,
      branchId: branch.id,
      fullName: payload.ownerName,
      email: payload.ownerEmail.toLowerCase(),
      password: payload.ownerPassword,
      role: 'owner',
      isActive: true,
    })

    await this.ensureInitialSetup(business.id)

    await SettingsService.saveSecrets(business.id, {
      smtpHost: payload.smtpHost,
      smtpPort: payload.smtpPort,
      smtpUsername: payload.smtpUsername,
      smtpPassword: payload.smtpPassword,
      smtpFrom: payload.smtpFrom,
      twilioSid: payload.twilioSid,
      twilioToken: payload.twilioToken,
      twilioFrom: payload.twilioFrom,
      stripePublishableKey: payload.stripePublishableKey,
      stripeSecretKey: payload.stripeSecretKey,
    })

    return { business, owner }
  }

  static async dataLocation() {
    return process.env.QUIKLY_DATA_DIR
  }
}

void db
