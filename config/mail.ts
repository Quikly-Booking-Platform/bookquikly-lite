import { defineConfig, transports } from '@adonisjs/mail'

export default defineConfig({
  default: 'smtp',
  from: {
    address: 'noreply@localhost',
    name: 'Quikly Standalone',
  },
  mailers: {
    smtp: transports.smtp({
      host: '127.0.0.1',
      port: 1025,
    }),
  },
})
