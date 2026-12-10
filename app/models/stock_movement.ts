import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class StockMovement extends BaseAppModel {
  static table = 'stock_movements'

  @column()
  declare businessId: string

  @column()
  declare productId: string

  @column()
  declare quantityDelta: number

  @column()
  declare reason: string
}
