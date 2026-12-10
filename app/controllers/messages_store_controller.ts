import type { HttpContext } from '@adonisjs/core/http'
import { sendMessageValidator } from '#validators/settings_validator'
import NotificationService from '#services/notification_service'

export default class MessagesStoreController {
  async handle({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(sendMessageValidator)
    const businessId = auth.user!.businessId
    const result =
      payload.channel === 'email'
        ? await NotificationService.sendEmail(
            businessId,
            payload.recipient,
            payload.subject || 'Message',
            payload.body
          )
        : await NotificationService.sendSms(businessId, payload.recipient, payload.body)
    return response.json({ data: result })
  }
}
