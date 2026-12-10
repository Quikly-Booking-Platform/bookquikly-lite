import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Service extends BaseAppModel {
  static table = 'services'

  @column()
  declare businessId: string

  @column()
  declare categoryId: string | null

  @column()
  declare name: string

  @column()
  declare durationMinutes: number

  @column()
  declare price: number

  @column()
  declare taxRate: number

  @column()
  declare isActive: boolean

  @column()
  declare archivedAt: string | null
}
