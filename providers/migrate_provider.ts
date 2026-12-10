import type { ApplicationService } from '@adonisjs/core/types'
import { MigrationRunner } from '@adonisjs/lucid/migration'
import db from '@adonisjs/lucid/services/db'
import app from '@adonisjs/core/services/app'

export default class MigrateProvider {
  constructor(protected app: ApplicationService) {}

  async ready() {
    if (this.app.getEnvironment() === 'repl') {
      return
    }
    const migrator = new MigrationRunner(db, app, {
      direction: 'up',
      dryRun: false,
      connectionName: db.primaryConnectionName,
    })
    await migrator.run()
    if (migrator.error) {
      throw migrator.error
    }
  }
}
