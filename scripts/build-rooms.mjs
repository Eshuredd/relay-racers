import { readFile, writeFile, readdir, mkdir, copyFile } from 'node:fs/promises'
import { extname } from 'node:path'
import assert from 'node:assert/strict'

const assets = {}
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.txt': 'text/plain', '': 'text/plain' }
for (const dir of ['', 'vendor/']) {
  for (const file of await readdir('dist/' + dir, { withFileTypes: true })) {
    if (!file.isFile() || file.name.startsWith('.')) continue
    const mime = types[extname(file.name)]
    assert(mime, file.name)
    const binary = !mime.startsWith('text/')
    const path = '/' + dir + file.name
    assets[path] = [mime, await readFile('dist' + path, binary ? 'base64' : 'utf8'), binary]
  }
}
const source = await readFile('worker/index.mjs', 'utf8')
const api = await readFile('worker/rooms.mjs', 'utf8')
const output = source.replace("import { rooms } from './rooms.mjs'", () => api)
  .replace('{} // bundled', () => JSON.stringify(assets))
await mkdir('dist/server', { recursive: true })
await mkdir('dist/.openai', { recursive: true })
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json')
await writeFile('dist/server/index.js', output)
if (process.argv.includes('--build-only')) {
  console.log('Packaged', Object.keys(assets).length, 'game assets')
  process.exit(0)
}
const worker = (await import('../dist/server/index.js')).default
for (const path of ['/', '/game.js', '/vendor/three.module.min.js', '/titan.ttf']) {
  const request = new Request('https://localhost' + path)
  const response = await worker.fetch(request, {})
  assert.equal(response.status, 200)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile('dist' + (path === '/' ? '/index.html' : path)))
}
console.log('Validated Worker and', Object.keys(assets).length, 'game assets')
