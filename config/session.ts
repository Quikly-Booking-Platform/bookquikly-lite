import { defineConfig, stores } from '@adonisjs/session'
import path from 'node:path'

const sessionConfig = defineConfig({
  enabled: true,
  cookieName: 'quikly-session',
  clearWithBrowser: false,
  age: '30d',
  cookie: {
    path: '/',
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
  },
  store: process.env.NODE_ENV === 'test' ? 'file' : 'cookie',
  stores: {
    cookie: stores.cookie(),
    file: stores.file({
      location: path.join(process.env.QUIKLY_DATA_DIR || 'tmp', 'sessions'),
    }),
  },
})

export default sessionConfig
