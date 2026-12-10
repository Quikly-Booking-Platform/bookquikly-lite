import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = process.env.QUIKLY_DATA_DIR || path.join(root, 'tmp', 'data')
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
fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true })

console.log(`Cleared database and uploads in ${dataDir}`)
console.log('Restart the app to recreate the database and run setup.')
