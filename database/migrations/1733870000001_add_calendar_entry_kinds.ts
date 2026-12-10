import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    const hasKind = await this.schema.hasColumn('appointments', 'kind')
    if (hasKind) return

    await this.db.rawQuery(`
      CREATE TABLE appointments_calendar_entries (
        id varchar(36) primary key,
        business_id varchar(36) not null,
        branch_id varchar(36) not null,
        staff_id varchar(36) not null,
        customer_id varchar(36),
        service_id varchar(36),
        starts_at varchar(255) not null,
        duration_minutes decimal(8, 2) not null,
        status varchar(30) not null,
        notes text,
        kind varchar(20) not null default 'booking',
        title varchar(255),
        ends_at varchar(255),
        is_all_day boolean not null default 0,
        block_type varchar(30),
        created_at datetime not null,
        updated_at datetime not null
      )
    `)
    await this.db.rawQuery(`
      INSERT INTO appointments_calendar_entries (
        id, business_id, branch_id, staff_id, customer_id, service_id,
        starts_at, duration_minutes, status, notes, kind, created_at, updated_at
      )
      SELECT id, business_id, branch_id, staff_id, customer_id, service_id,
        starts_at, duration_minutes, status, notes, 'booking', created_at, updated_at
      FROM appointments
    `)
    await this.db.rawQuery('DROP TABLE appointments')
    await this.db.rawQuery('ALTER TABLE appointments_calendar_entries RENAME TO appointments')
    await this.db.rawQuery(
      'CREATE INDEX appointments_business_id_index ON appointments (business_id)'
    )
  }

  async down() {
    // Calendar entry columns stay in place for existing databases.
  }
}
