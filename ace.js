import '@poppinss/ts-exec'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

if (process.argv.includes('test')) {
  process.env.NODE_ENV = 'test'
  process.env.QUIKLY_DATA_DIR ||= mkdtempSync(path.join(tmpdir(), 'quikly-lite-test-'))
}

await import('./bin/console.js')
