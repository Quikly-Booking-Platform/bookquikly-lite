import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Category extends BaseAppModel {
  static table = 'categories'

  @column()
  declare businessId: string

  @column()
  declare name: string

  @column()
  declare isActive: boolean

  @column()
  declare archivedAt: string | null
}
