import { column } from '@adonisjs/lucid/orm'
import BaseAppModel from '#models/base_app_model'

export default class Appointment extends BaseAppModel {
  static table = 'appointments'

  @column()
  declare businessId: string

  @column()
  declare branchId: string

  @column()
  declare staffId: string

  @column()
  declare customerId: string

  @column()
  declare serviceId: string

  @column()
  declare startsAt: string

  @column()
  declare durationMinutes: number

  @column()
  declare status: string

  @column()
  declare notes: string | null
}
