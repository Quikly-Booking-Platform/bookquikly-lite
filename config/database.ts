import path from 'node:path'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  connection: 'sqlite',
  connections: {
    sqlite: {
      client: 'better-sqlite3',
      connection: {
        filename: path.join(
          process.env.QUIKLY_DATA_DIR || path.join(process.cwd(), 'tmp', 'data'),
          'quikly.sqlite'
        ),
      },
      useNullAsDefault: true,
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
    },
  },
})

export default dbConfig
