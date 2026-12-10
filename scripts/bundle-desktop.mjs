import { execSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const targetRoot = process.env.CARGO_TARGET_DIR || path.join(root, 'src-tauri', 'target')

function detachStaleImages() {
  if (process.platform !== 'darwin') return
  let info = ''
  try {
    info = execSync('hdiutil info', { encoding: 'utf8' })
  } catch {
    return
  }

  for (const block of info.split('================================================')) {
    const image = block.match(/image-path\s*:\s*(.+)/)?.[1]?.trim()
    if (!image || !image.includes('Quikly Lite') || !path.basename(image).startsWith('rw.')) {
      continue
    }
    const mounts = [...block.matchAll(/\/Volumes\/\S+/g)].map((match) => match[0])
    const device = block.match(/\/dev\/disk\d+/)?.[0]
    for (const mount of mounts) {
      spawnSync('hdiutil', ['detach', mount, '-force'], { stdio: 'ignore' })
    }
    if (device) {
      spawnSync('hdiutil', ['detach', device, '-force'], { stdio: 'ignore' })
    }
    fs.rmSync(image, { force: true })
  }
}

function createDmg() {
  const app = path.join(targetRoot, 'release', 'bundle', 'macos', 'Quikly Lite.app')
  if (!fs.existsSync(app)) return false

  const config = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri', 'tauri.conf.json'), 'utf8'))
  const arch = process.arch === 'arm64' ? 'aarch64' : 'x64'
  const dmgDir = path.join(targetRoot, 'release', 'bundle', 'dmg')
  const output = path.join(dmgDir, `Quikly Lite_${config.version}_${arch}.dmg`)
  fs.mkdirSync(dmgDir, { recursive: true })

  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'quikly-dmg-'))
  try {
    fs.cpSync(app, path.join(stage, 'Quikly Lite.app'), { recursive: true, verbatimSymlinks: true })
    fs.symlinkSync('/Applications', path.join(stage, 'Applications'))
    fs.rmSync(output, { force: true })
    execSync(
      `hdiutil create -volname ${JSON.stringify(config.productName)} -srcfolder ${JSON.stringify(stage)} -ov -format UDZO ${JSON.stringify(output)}`,
      { stdio: 'inherit' }
    )
  } finally {
    fs.rmSync(stage, { recursive: true, force: true })
  }
  return fs.existsSync(output)
}

detachStaleImages()

const build = spawnSync('yarn', ['tauri', 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: process.env,
})

if (build.status === 0) {
  process.exit(0)
}

if (process.platform === 'darwin') {
  detachStaleImages()
  const app = path.join(targetRoot, 'release', 'bundle', 'macos', 'Quikly Lite.app')
  if (!fs.existsSync(app)) {
    const rebuilt = spawnSync('yarn', ['tauri', 'build', '--bundles', 'app'], {
      cwd: root,
      stdio: 'inherit',
      env: process.env,
    })
    if (rebuilt.status !== 0) {
      process.exit(rebuilt.status ?? 1)
    }
  }
  if (createDmg()) {
    console.log('Created the macOS disk image from the app bundle.')
    process.exit(0)
  }
}

process.exit(build.status ?? 1)
