import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

export function resolveDataDir(): string {
  if (process.env.QUIKLY_DATA_DIR) {
    return process.env.QUIKLY_DATA_DIR
  }

  if (process.env.NODE_ENV === 'production') {
    if (process.platform === 'darwin') {
      return path.join(os.homedir(), 'Library', 'Application Support', 'Quikly Standalone')
    }
    if (process.platform === 'win32') {
      return path.join(process.env.APPDATA || os.homedir(), 'Quikly Standalone')
    }
    return path.join(os.homedir(), '.local', 'share', 'quikly-standalone')
  }

  return path.join(process.cwd(), 'tmp', 'data')
}

export function ensureRuntimeEnv() {
  const dataDir = resolveDataDir()
  fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true })

  const keyPath = path.join(dataDir, 'app.key')
  if (!process.env.APP_KEY) {
    if (fs.existsSync(keyPath)) {
      process.env.APP_KEY = fs.readFileSync(keyPath, 'utf8').trim()
    } else {
      const key = randomBytes(32).toString('base64')
      fs.writeFileSync(keyPath, key, { mode: 0o600 })
      process.env.APP_KEY = key
    }
  }

  process.env.NODE_ENV ||= 'development'
  process.env.PORT ||= '3344'
  process.env.HOST ||= '127.0.0.1'
  process.env.APP_URL ||= `http://${process.env.HOST}:${process.env.PORT}`
  process.env.LOG_LEVEL ||= 'info'
  process.env.SESSION_DRIVER ||= 'cookie'
  process.env.QUIKLY_DATA_DIR = dataDir
}
