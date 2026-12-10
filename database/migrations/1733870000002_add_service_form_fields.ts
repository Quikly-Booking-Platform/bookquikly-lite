import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('services', (table) => {
      table.text('description').nullable()
      table.string('image_path').nullable()
      table.boolean('is_public').notNullable().defaultTo(true)
      table.boolean('intro_price_enabled').notNullable().defaultTo(false)
      table.decimal('intro_price', 12, 2).nullable()
    })
  }

  async down() {
    this.schema.alterTable('services', (table) => {
      table.dropColumn('description')
      table.dropColumn('image_path')
      table.dropColumn('is_public')
      table.dropColumn('intro_price_enabled')
      table.dropColumn('intro_price')
    })
  }
}
