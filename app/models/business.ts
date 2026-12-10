import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Business extends BaseAppModel {
  static table = 'businesses'

  @column()
  declare name: string

  @column()
  declare timezone: string

  @column()
  declare countryIso2: string

  @column()
  declare currency: string

  @column()
  declare logoPath: string | null

  @column()
  declare emailEnabled: boolean

  @column()
  declare smsEnabled: boolean

  @column()
  declare stripeEnabled: boolean
}
