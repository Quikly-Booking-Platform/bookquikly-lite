import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Invoice extends BaseAppModel {
  static table = 'invoices'

  @column()
  declare businessId: string

  @column()
  declare customerId: string | null

  @column()
  declare appointmentId: string | null

  @column()
  declare number: string

  @column()
  declare status: string

  @column()
  declare subtotal: number

  @column()
  declare taxTotal: number

  @column()
  declare total: number
}
