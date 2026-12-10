import nodemailer from 'nodemailer'
import twilio from 'twilio'
import BusinessRepository from '#repositories/business_repository'
import SettingRepository from '#repositories/setting_repository'
import SettingsService from '#services/settings_service'

export default class NotificationService {
  static async sendEmail(businessId: string, to: string, subject: string, body: string) {
    const business = await BusinessRepository.find(businessId)
    if (!business?.emailEnabled) return { skipped: true }
    const secrets = await SettingsService.getSecrets(businessId)
    if (!secrets.smtpHost || !secrets.smtpPort || !secrets.smtpFrom) {
      await SettingRepository.createCorrespondence({
        businessId,
        channel: 'email',
        recipient: to,
        subject,
        status: 'failed',
        errorMessage: 'SMTP is not configured',
      })
      return { skipped: true }
    }
    try {
      const transport = nodemailer.createTransport({
        host: secrets.smtpHost,
        port: Number(secrets.smtpPort),
        secure: Number(secrets.smtpPort) === 465,
        auth: secrets.smtpUsername
          ? { user: secrets.smtpUsername, pass: secrets.smtpPassword || '' }
          : undefined,
      })
      await transport.sendMail({
        from: secrets.smtpFrom,
        to,
        subject,
        text: body,
      })
      await SettingRepository.createCorrespondence({
        businessId,
        channel: 'email',
        recipient: to,
        subject,
        status: 'sent',
        errorMessage: null,
      })
      return { skipped: false }
    } catch (error) {
      await SettingRepository.createCorrespondence({
        businessId,
        channel: 'email',
        recipient: to,
        subject,
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Send failed',
      })
      return { skipped: false, failed: true }
    }
  }

  static async sendSms(businessId: string, to: string, body: string) {
    const business = await BusinessRepository.find(businessId)
    if (!business?.smsEnabled) return { skipped: true }
    const secrets = await SettingsService.getSecrets(businessId)
    if (!secrets.twilioSid || !secrets.twilioToken || !secrets.twilioFrom) {
      await SettingRepository.createCorrespondence({
        businessId,
        channel: 'sms',
        recipient: to,
        subject: null,
        status: 'failed',
        errorMessage: 'Twilio is not configured',
      })
      return { skipped: true }
    }
    try {
      const client = twilio(secrets.twilioSid, secrets.twilioToken)
      await client.messages.create({ from: secrets.twilioFrom, to, body })
      await SettingRepository.createCorrespondence({
        businessId,
        channel: 'sms',
        recipient: to,
        subject: null,
        status: 'sent',
        errorMessage: null,
      })
      return { skipped: false }
    } catch (error) {
      await SettingRepository.createCorrespondence({
        businessId,
        channel: 'sms',
        recipient: to,
        subject: null,
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Send failed',
      })
      return { skipped: false, failed: true }
    }
  }
}
