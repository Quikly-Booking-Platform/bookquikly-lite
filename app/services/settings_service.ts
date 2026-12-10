import { Exception } from '@adonisjs/core/exceptions'
import BusinessRepository from '#repositories/business_repository'
import SettingRepository from '#repositories/setting_repository'
import { decryptSecret, encryptSecret } from '#utils/secret_box'

const SECRET_KEYS = [
  'smtpHost',
  'smtpPort',
  'smtpUsername',
  'smtpPassword',
  'smtpFrom',
  'twilioSid',
  'twilioToken',
  'twilioFrom',
  'stripePublishableKey',
  'stripeSecretKey',
] as const

export type IntegrationSecrets = Partial<Record<(typeof SECRET_KEYS)[number], string>>

export default class SettingsService {
  static async getSecret(businessId: string, key: string) {
    const row = await SettingRepository.find(businessId, key)
    if (!row) return ''
    try {
      return decryptSecret(row.valueEncrypted)
    } catch {
      return ''
    }
  }

  static async getSecrets(businessId: string): Promise<IntegrationSecrets> {
    const result: IntegrationSecrets = {}
    for (const key of SECRET_KEYS) {
      result[key] = await this.getSecret(businessId, key)
    }
    return result
  }

  static async saveSecrets(businessId: string, values: IntegrationSecrets) {
    for (const key of SECRET_KEYS) {
      const value = values[key]
      if (value === undefined || value === null || value === '') continue
      await SettingRepository.upsert(businessId, key, encryptSecret(value))
    }
  }

  static async publicIntegrations(businessId: string) {
    const business = await BusinessRepository.find(businessId)
    const secrets = await this.getSecrets(businessId)
    return {
      emailEnabled: Boolean(business?.emailEnabled),
      smsEnabled: Boolean(business?.smsEnabled),
      stripeEnabled: Boolean(business?.stripeEnabled),
      smtpHost: secrets.smtpHost || '',
      smtpPort: secrets.smtpPort || '',
      smtpUsername: secrets.smtpUsername || '',
      smtpPasswordSet: Boolean(secrets.smtpPassword),
      smtpFrom: secrets.smtpFrom || '',
      twilioSid: secrets.twilioSid || '',
      twilioTokenSet: Boolean(secrets.twilioToken),
      twilioFrom: secrets.twilioFrom || '',
      stripePublishableKey: secrets.stripePublishableKey || '',
      stripeSecretSet: Boolean(secrets.stripeSecretKey),
    }
  }

  static async updateIntegrations(
    businessId: string,
    payload: IntegrationSecrets & { emailEnabled: boolean; smsEnabled: boolean; stripeEnabled: boolean }
  ) {
    const business = await BusinessRepository.find(businessId)
    if (!business) {
      throw new Exception('Business not found', { status: 404 })
    }
    await this.saveSecrets(businessId, payload)
    const secrets = await this.getSecrets(businessId)
    if (payload.emailEnabled && (!secrets.smtpHost || !secrets.smtpPort || !secrets.smtpFrom)) {
      throw new Exception('Save SMTP host, port, and from address before enabling email.', { status: 422 })
    }
    if (payload.smsEnabled && (!secrets.twilioSid || !secrets.twilioToken || !secrets.twilioFrom)) {
      throw new Exception('Save Twilio credentials before enabling SMS.', { status: 422 })
    }
    if (payload.stripeEnabled && (!secrets.stripePublishableKey || !secrets.stripeSecretKey)) {
      throw new Exception('Save Stripe keys before enabling card payments.', { status: 422 })
    }
    await BusinessRepository.update(business, {
      emailEnabled: payload.emailEnabled,
      smsEnabled: payload.smsEnabled,
      stripeEnabled: payload.stripeEnabled,
    })
    return this.publicIntegrations(businessId)
  }
}
