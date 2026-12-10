import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function developmentDataDir() {
  if (process.platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'com.quikly.standalone', 'dev')
  }
  if (process.platform === 'win32') {
    return path.join(process.env.APPDATA || os.homedir(), 'com.quikly.standalone', 'dev')
  }
  return path.join(os.homedir(), '.local', 'share', 'quikly-standalone', 'dev')
}

const dataDir = process.env.QUIKLY_DATA_DIR || developmentDataDir()
const databaseFiles = [
  'quikly.sqlite',
  'quikly.sqlite-wal',
  'quikly.sqlite-shm',
  'quikly.sqlite-journal',
]

fs.mkdirSync(dataDir, { recursive: true })

for (const file of databaseFiles) {
  fs.rmSync(path.join(dataDir, file), { force: true })
}

fs.rmSync(path.join(dataDir, 'uploads'), { recursive: true, force: true })

const legacyDir = path.join(root, 'tmp', 'data')
for (const file of databaseFiles) {
  fs.rmSync(path.join(legacyDir, file), { force: true })
}
fs.rmSync(path.join(legacyDir, 'uploads'), { recursive: true, force: true })

console.log(`Cleared database in ${dataDir}`)
console.log('Restart the app to recreate the database and run setup.')
