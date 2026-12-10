import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const target = execSync('rustc --print host-tuple').toString().trim()
const ext = process.platform === 'win32' ? '.exe' : ''
const binaries = path.join(root, 'src-tauri', 'binaries')
const resources = path.join(root, 'src-tauri', 'resources', 'app')

const runtimeRoots = [
  '@adonisjs/auth',
  '@adonisjs/core',
  '@adonisjs/cors',
  '@adonisjs/inertia',
  '@adonisjs/lucid',
  '@adonisjs/mail',
  '@adonisjs/session',
  '@adonisjs/shield',
  '@adonisjs/static',
  '@adonisjs/vite',
  '@vinejs/vine',
  'better-sqlite3',
  'edge.js',
  'luxon',
  'nodemailer',
  'reflect-metadata',
  'stripe',
  'twilio',
  'youch',
]

const skipPeers = new Set([
  '@adonisjs/assembler',
  '@inertiajs/core',
  '@inertiajs/react',
  '@inertiajs/vue3',
  '@japa/api-client',
  '@japa/plugin-adonisjs',
  '@tuyau/core',
  'react',
  'react-dom',
  'vite',
  'vue',
])

fs.mkdirSync(binaries, { recursive: true })
fs.rmSync(resources, { recursive: true, force: true })
fs.mkdirSync(resources, { recursive: true })

execSync('node ace.js build', { cwd: root, stdio: 'inherit' })

const copy = (from, to) => {
  fs.cpSync(from, to, { recursive: true })
}

copy(path.join(root, 'build'), path.join(resources, 'build'))
copy(path.join(root, 'package.json'), path.join(resources, 'package.json'))
copy(path.join(root, 'yarn.lock'), path.join(resources, 'yarn.lock'))
copy(path.join(root, '.yarnrc.yml'), path.join(resources, '.yarnrc.yml'))
if (fs.existsSync(path.join(root, 'public'))) {
  copy(path.join(root, 'public'), path.join(resources, 'build', 'public'))
}

execSync('yarn workspaces focus --production', {
  cwd: resources,
  stdio: 'inherit',
  env: {
    ...process.env,
    YARN_ENABLE_IMMUTABLE_INSTALLS: 'false',
  },
})

const packagedModules = path.join(resources, 'node_modules')
const builtSqlite = path.join(root, 'node_modules', 'better-sqlite3', 'build', 'Release', 'better_sqlite3.node')
const packagedSqlite = path.join(packagedModules, 'better-sqlite3', 'build', 'Release', 'better_sqlite3.node')
if (!fs.existsSync(packagedSqlite) && fs.existsSync(builtSqlite)) {
  fs.mkdirSync(path.dirname(packagedSqlite), { recursive: true })
  fs.copyFileSync(builtSqlite, packagedSqlite)
}

pruneToRuntime(packagedModules)
stripUnusedFiles(packagedModules)
stripSqliteSources(path.join(packagedModules, 'better-sqlite3'))

fs.rmSync(path.join(resources, 'yarn.lock'), { force: true })
fs.rmSync(path.join(resources, '.yarnrc.yml'), { force: true })
fs.rmSync(path.join(resources, '.yarn'), { recursive: true, force: true })
fs.rmSync(path.join(resources, 'node_modules', '.bin'), { recursive: true, force: true })
fs.rmSync(path.join(resources, 'node_modules', '.yarn-state.yml'), { force: true })
fs.rmSync(path.join(resources, 'node_modules', '.package-lock.json'), { force: true })

fs.writeFileSync(
  path.join(resources, 'launcher.mjs'),
  "import path from 'node:path'\nimport { fileURLToPath, pathToFileURL } from 'node:url'\nconst root = path.dirname(fileURLToPath(import.meta.url))\nconst parentPid = process.ppid\nsetInterval(() => {\n  try {\n    process.kill(parentPid, 0)\n  } catch {\n    process.exit(0)\n  }\n  if (process.ppid !== parentPid) process.exit(0)\n}, 500).unref()\nprocess.chdir(path.join(root, 'build'))\nawait import(pathToFileURL(path.join(root, 'build/bin/server.js')).href)\n"
)

const dest = path.join(binaries, `quikly-node-${target}${ext}`)
fs.copyFileSync(process.execPath, dest)
fs.chmodSync(dest, 0o755)
stripNodeBinary(dest)
console.log(`Prepared desktop resources for ${target}`)

function packageDir(modulesDir, name) {
  return path.join(modulesDir, ...name.split('/'))
}

function readPackage(dir) {
  const file = path.join(dir, 'package.json')
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function resolvePackage(fromDir, name, modulesRoot) {
  let current = fromDir
  while (current.startsWith(modulesRoot) || current === path.dirname(modulesRoot)) {
    const candidate = packageDir(path.join(current, 'node_modules'), name)
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate
    const sibling = packageDir(current, name)
    if (current.endsWith(`${path.sep}node_modules`) && fs.existsSync(path.join(sibling, 'package.json'))) {
      return sibling
    }
    const parent = path.dirname(current)
    if (parent === current) break
    current = parent
  }
  const hoisted = packageDir(modulesRoot, name)
  if (fs.existsSync(path.join(hoisted, 'package.json'))) return hoisted
  return null
}

function dependencyNames(pkg) {
  const names = new Set([
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.optionalDependencies || {}),
  ])
  for (const [name, meta] of Object.entries(pkg.peerDependenciesMeta || {})) {
    if (!meta?.optional) names.add(name)
  }
  for (const name of Object.keys(pkg.peerDependencies || {})) {
    if (skipPeers.has(name)) continue
    if (pkg.peerDependenciesMeta?.[name]?.optional) continue
    names.add(name)
  }
  return names
}

function pruneToRuntime(modulesRoot) {
  const kept = new Set()
  const queue = []

  for (const name of runtimeRoots) {
    const dir = resolvePackage(modulesRoot, name, modulesRoot)
    if (!dir) {
      throw new Error(`Missing runtime package ${name}`)
    }
    queue.push(dir)
  }

  while (queue.length) {
    const dir = queue.pop()
    const real = fs.realpathSync(dir)
    if (kept.has(real)) continue
    kept.add(real)
    const pkg = readPackage(real)
    if (!pkg) continue
    for (const name of dependencyNames(pkg)) {
      const resolved = resolvePackage(real, name, modulesRoot)
      if (resolved) queue.push(resolved)
    }
  }

  const removeUnkept = (dir) => {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.bin' || entry.name.startsWith('.')) {
        fs.rmSync(path.join(dir, entry.name), { recursive: true, force: true })
        continue
      }
      const full = path.join(dir, entry.name)
      if (entry.name.startsWith('@') && entry.isDirectory()) {
        for (const scoped of fs.readdirSync(full, { withFileTypes: true })) {
          const scopedDir = path.join(full, scoped.name)
          const real = fs.existsSync(scopedDir) ? fs.realpathSync(scopedDir) : scopedDir
          if (!kept.has(real)) {
            fs.rmSync(scopedDir, { recursive: true, force: true })
          } else {
            const nested = path.join(scopedDir, 'node_modules')
            if (fs.existsSync(nested)) removeUnkept(nested)
          }
        }
        if (fs.readdirSync(full).length === 0) fs.rmSync(full, { recursive: true, force: true })
        continue
      }
      const real = fs.existsSync(full) ? fs.realpathSync(full) : full
      if (!kept.has(real)) {
        fs.rmSync(full, { recursive: true, force: true })
      } else {
        const nested = path.join(full, 'node_modules')
        if (fs.existsSync(nested)) removeUnkept(nested)
      }
    }
  }

  removeUnkept(modulesRoot)
}

function stripUnusedFiles(dir) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (['test', 'tests', 'docs', 'examples', 'example', '.github', 'coverage'].includes(entry.name)) {
        fs.rmSync(full, { recursive: true, force: true })
        continue
      }
      stripUnusedFiles(full)
      continue
    }
    if (
      entry.name.endsWith('.map') ||
      entry.name.endsWith('.d.ts') ||
      entry.name.endsWith('.d.cts') ||
      entry.name.endsWith('.d.mts') ||
      entry.name.endsWith('.md') ||
      entry.name.endsWith('.markdown') ||
      entry.name === 'CHANGELOG' ||
      entry.name.startsWith('CHANGELOG.')
    ) {
      fs.rmSync(full, { force: true })
    }
  }
}

function stripSqliteSources(dir) {
  if (!fs.existsSync(dir)) return
  for (const name of ['deps', 'src', 'binding.gyp']) {
    fs.rmSync(path.join(dir, name), { recursive: true, force: true })
  }
}

function stripNodeBinary(file) {
  if (process.platform === 'win32') return
  try {
    execSync(`strip -x ${JSON.stringify(file)}`, { stdio: 'ignore' })
    if (process.platform === 'darwin') {
      execSync(`codesign --force --sign - ${JSON.stringify(file)}`, { stdio: 'ignore' })
    }
  } catch {
    fs.copyFileSync(process.execPath, file)
    fs.chmodSync(file, 0o755)
  }
}
