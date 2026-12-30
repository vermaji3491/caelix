import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css'])
const imageReference = /\/images\/([A-Za-z0-9._/-]+\.(?:png|jpe?g|webp|avif))/g

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = path.join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(filePath)
    return sourceExtensions.has(path.extname(entry.name)) ? [filePath] : []
  })
}

test('all referenced public images exist', () => {
  const missing = []

  for (const directory of ['app', 'components', 'lib']) {
    for (const filePath of sourceFiles(path.join(root, directory))) {
      const source = readFileSync(filePath, 'utf8')
      for (const [, asset] of source.matchAll(imageReference)) {
        if (!existsSync(path.join(root, 'public', 'images', asset))) {
          missing.push(`${path.relative(root, filePath)} -> ${asset}`)
        }
      }
    }
  }

  assert.deepEqual(missing, [])
})
