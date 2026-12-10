import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Tax extends BaseAppModel {
  static table = 'taxes'

  @column()
  declare businessId: string

  @column()
  declare name: string

  @column()
  declare rate: number

  @column()
  declare isDefault: boolean
}
