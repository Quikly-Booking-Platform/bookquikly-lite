import { column } from '@adonisjs/lucid/orm'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import BaseAppModel from '#models/base_app_model'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class Staff extends compose(BaseAppModel, AuthFinder) {
  static table = 'staff'

  @column()
  declare businessId: string

  @column()
  declare branchId: string

  @column()
  declare fullName: string

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare role: 'owner' | 'team'

  @column()
  declare isActive: boolean

  @column()
  declare jobTitle: string | null

  @column()
  declare bio: string | null

  @column()
  declare phone: string | null

  @column()
  declare phoneCode: string | null

  @column()
  declare color: string

  @column()
  declare isBookable: boolean

  @column()
  declare scheduleJson: string | null

  static accessTokens = DbAccessTokensProvider.forModel(Staff)
}
