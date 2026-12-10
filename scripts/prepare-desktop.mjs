import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const target = execSync('rustc --print host-tuple').toString().trim()
const ext = process.platform === 'win32' ? '.exe' : ''
const binaries = path.join(root, 'src-tauri', 'binaries')
const resources = path.join(root, 'src-tauri', 'resources', 'app')

fs.mkdirSync(binaries, { recursive: true })
fs.rmSync(resources, { recursive: true, force: true })
fs.mkdirSync(resources, { recursive: true })

execSync('node ace.js build', { cwd: root, stdio: 'inherit' })

const copy = (from, to) => {
  fs.cpSync(from, to, { recursive: true })
}

copy(path.join(root, 'build'), path.join(resources, 'build'))
copy(path.join(root, 'node_modules'), path.join(resources, 'node_modules'))
copy(path.join(root, 'package.json'), path.join(resources, 'package.json'))
if (fs.existsSync(path.join(root, 'public'))) {
  copy(path.join(root, 'public'), path.join(resources, 'build', 'public'))
}

fs.writeFileSync(
  path.join(resources, 'launcher.mjs'),
  "import path from 'node:path'\nimport { fileURLToPath, pathToFileURL } from 'node:url'\nconst root = path.dirname(fileURLToPath(import.meta.url))\nconst parentPid = process.ppid\nsetInterval(() => {\n  try {\n    process.kill(parentPid, 0)\n  } catch {\n    process.exit(0)\n  }\n  if (process.ppid !== parentPid) process.exit(0)\n}, 500).unref()\nprocess.chdir(path.join(root, 'build'))\nawait import(pathToFileURL(path.join(root, 'build/bin/server.js')).href)\n"
)

const dest = path.join(binaries, `quikly-node-${target}${ext}`)
fs.copyFileSync(process.execPath, dest)
fs.chmodSync(dest, 0o755)
console.log(`Prepared desktop resources for ${target}`)
