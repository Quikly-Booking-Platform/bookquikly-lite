import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Branch extends BaseAppModel {
  static table = 'branches'

  @column()
  declare businessId: string

  @column()
  declare name: string

  @column()
  declare isDefault: boolean
}
