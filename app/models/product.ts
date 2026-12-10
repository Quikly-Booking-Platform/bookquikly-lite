import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Product extends BaseAppModel {
  static table = 'products'

  @column()
  declare businessId: string

  @column()
  declare name: string

  @column()
  declare sku: string | null

  @column()
  declare price: number

  @column()
  declare taxRate: number

  @column()
  declare stockQuantity: number

  @column()
  declare imagePath: string | null

  @column()
  declare isActive: boolean

  @column()
  declare archivedAt: string | null
}
