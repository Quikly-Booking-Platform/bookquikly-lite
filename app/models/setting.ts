import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Setting extends BaseAppModel {
  static table = 'settings'

  @column()
  declare businessId: string

  @column()
  declare key: string

  @column()
  declare valueEncrypted: string
}
