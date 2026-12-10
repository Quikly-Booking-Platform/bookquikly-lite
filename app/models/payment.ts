import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Payment extends BaseAppModel {
  static table = 'payments'

  @column()
  declare businessId: string

  @column()
  declare invoiceId: string

  @column()
  declare method: string

  @column()
  declare amount: number

  @column()
  declare status: string

  @column()
  declare stripePaymentIntentId: string | null
}
