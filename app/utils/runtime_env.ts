import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

function developmentDataDir(): string {
  if (process.platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'com.quikly.standalone', 'dev')
  }
  if (process.platform === 'win32') {
    return path.join(process.env.APPDATA || os.homedir(), 'com.quikly.standalone', 'dev')
  }
  return path.join(os.homedir(), '.local', 'share', 'quikly-standalone', 'dev')
}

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

  return developmentDataDir()
}

function copyLegacyDevData(dataDir: string) {
  const legacyDir = path.join(process.cwd(), 'tmp', 'data')
  const legacyDb = path.join(legacyDir, 'quikly.sqlite')
  const nextDb = path.join(dataDir, 'quikly.sqlite')
  if (fs.existsSync(nextDb) || !fs.existsSync(legacyDb)) return

  fs.mkdirSync(dataDir, { recursive: true })
  for (const name of fs.readdirSync(legacyDir)) {
    fs.cpSync(path.join(legacyDir, name), path.join(dataDir, name), { recursive: true })
  }
}

export function ensureRuntimeEnv() {
  const dataDir = resolveDataDir()
  if (!process.env.QUIKLY_DATA_DIR && process.env.NODE_ENV !== 'production') {
    copyLegacyDevData(dataDir)
  }
  fs.mkdirSync(dataDir, { recursive: true })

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
