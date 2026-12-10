import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const target = execSync('rustc --print host-tuple').toString().trim()
const ext = process.platform === 'win32' ? '.exe' : ''
const binaries = path.join(root, 'src-tauri', 'binaries')
const dest = path.join(binaries, `quikly-node-${target}${ext}`)
const resources = path.join(root, 'src-tauri', 'resources', 'app')

fs.mkdirSync(binaries, { recursive: true })
if (!fs.existsSync(dest)) {
  fs.copyFileSync(process.execPath, dest)
  fs.chmodSync(dest, 0o755)
}

fs.mkdirSync(resources, { recursive: true })
const placeholder = path.join(resources, '.keep')
if (!fs.existsSync(placeholder)) {
  fs.writeFileSync(placeholder, '')
}
