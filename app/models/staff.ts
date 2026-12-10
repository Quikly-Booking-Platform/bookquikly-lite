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

  static accessTokens = DbAccessTokensProvider.forModel(Staff)
}
