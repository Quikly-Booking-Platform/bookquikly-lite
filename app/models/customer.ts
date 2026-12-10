import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Customer extends BaseAppModel {
  static table = 'customers'

  @column()
  declare businessId: string

  @column()
  declare fullName: string

  @column()
  declare email: string | null

  @column()
  declare phone: string | null

  @column()
  declare notes: string | null

  @column()
  declare archivedAt: string | null
}
