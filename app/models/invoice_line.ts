import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class InvoiceLine extends BaseAppModel {
  static table = 'invoice_lines'

  @column()
  declare invoiceId: string

  @column()
  declare description: string

  @column()
  declare quantity: number

  @column()
  declare unitPrice: number

  @column()
  declare taxRate: number

  @column()
  declare lineTotal: number
}
