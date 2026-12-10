import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Correspondence extends BaseAppModel {
  static table = 'correspondences'

  @column()
  declare businessId: string

  @column()
  declare channel: string

  @column()
  declare recipient: string

  @column()
  declare subject: string | null

  @column()
  declare status: string

  @column()
  declare errorMessage: string | null
}
