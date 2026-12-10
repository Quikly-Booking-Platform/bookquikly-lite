import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.dropTableIfExists('invoice_lines')
    this.schema.dropTableIfExists('payments')
    this.schema.dropTableIfExists('invoices')
    this.schema.dropTableIfExists('stock_movements')
    this.schema.dropTableIfExists('products')
    this.schema.dropTableIfExists('categories')
    this.schema.dropTableIfExists('taxes')
  }

  async down() {
    this.schema.createTable('categories', (table) => {
      table.string('id', 36).primary()
      table.string('business_id', 36).notNullable().index()
      table.string('name').notNullable()
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('archived_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('products', (table) => {
      table.string('id', 36).primary()
      table.string('business_id', 36).notNullable().index()
      table.string('name').notNullable()
      table.string('sku').nullable()
      table.decimal('price', 12, 2).notNullable()
      table.decimal('tax_rate', 8, 2).notNullable().defaultTo(0)
      table.integer('stock_quantity').notNullable().defaultTo(0)
      table.string('image_path').nullable()
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('archived_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('stock_movements', (table) => {
      table.string('id', 36).primary()
      table.string('business_id', 36).notNullable().index()
      table.string('product_id', 36).notNullable().index()
      table.integer('quantity_delta').notNullable()
      table.string('reason').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('invoices', (table) => {
      table.string('id', 36).primary()
      table.string('business_id', 36).notNullable().index()
      table.string('customer_id', 36).nullable()
      table.string('appointment_id', 36).nullable()
      table.string('number').notNullable()
      table.string('status', 30).notNullable()
      table.decimal('subtotal', 12, 2).notNullable()
      table.decimal('tax_total', 12, 2).notNullable()
      table.decimal('total', 12, 2).notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('invoice_lines', (table) => {
      table.string('id', 36).primary()
      table.string('invoice_id', 36).notNullable().index()
      table.string('description').notNullable()
      table.decimal('quantity', 12, 2).notNullable()
      table.decimal('unit_price', 12, 2).notNullable()
      table.decimal('tax_rate', 8, 2).notNullable()
      table.decimal('line_total', 12, 2).notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('payments', (table) => {
      table.string('id', 36).primary()
      table.string('business_id', 36).notNullable().index()
      table.string('invoice_id', 36).notNullable().index()
      table.string('method', 30).notNullable()
      table.decimal('amount', 12, 2).notNullable()
      table.string('status', 30).notNullable()
      table.string('stripe_payment_intent_id').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('taxes', (table) => {
      table.string('id', 36).primary()
      table.string('business_id', 36).notNullable().index()
      table.string('name').notNullable()
      table.decimal('rate', 8, 2).notNullable()
      table.boolean('is_default').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })
  }
}
