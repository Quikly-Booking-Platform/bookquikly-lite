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
  declare customerId: string | null

  @column()
  declare serviceId: string | null

  @column()
  declare startsAt: string

  @column()
  declare durationMinutes: number

  @column()
  declare status: string

  @column()
  declare notes: string | null

  @column()
  declare kind: string

  @column()
  declare title: string | null

  @column()
  declare endsAt: string | null

  @column()
  declare isAllDay: boolean

  @column()
  declare blockType: string | null

  @column()
  declare blockGroupId: string | null
}
