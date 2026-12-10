import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class BusinessHour extends BaseAppModel {
  static table = 'business_hours'

  @column()
  declare businessId: string

  @column()
  declare weekday: number

  @column()
  declare opensAt: string

  @column()
  declare closesAt: string

  @column()
  declare isClosed: boolean
}
