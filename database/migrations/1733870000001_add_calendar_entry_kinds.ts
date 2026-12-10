import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    const hasKind = await this.schema.hasColumn('appointments', 'kind')
    if (hasKind) return

    this.schema.alterTable('appointments', (table) => {
      table.string('kind', 20).notNullable().defaultTo('booking')
      table.string('title').nullable()
      table.string('ends_at').nullable()
      table.boolean('is_all_day').notNullable().defaultTo(false)
      table.string('block_type', 30).nullable()
      table.string('block_group_id', 36).nullable()
    })
  }

  async down() {
    // Calendar entry columns stay in place for existing databases.
  }
}
