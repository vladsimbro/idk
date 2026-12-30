import { readdir, readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

const limits = new Map([
  ['.html', 32 * 1024],
  ['.js', 60 * 1024],
  ['.css', 16 * 1024],
])
const totals = new Map()
const totalLimit = 450 * 1024

let total = 0
for (const entry of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const extension = extname(entry.name)
  const content = await readFile(join(entry.parentPath, entry.name))
  total += content.byteLength
  if (limits.has(extension)) {
    totals.set(extension, (totals.get(extension) ?? 0) + gzipSync(content, { level: 9 }).byteLength)
  }
}

function check(label, actual, limit) {
  console.log(`${label}: ${(actual / 1024).toFixed(1)} / ${limit / 1024} KiB`)
  if (actual > limit) process.exitCode = 1
}

for (const [extension, limit] of limits) {
  if (!totals.has(extension)) throw new Error(`No ${extension} files in dist. Run npm run build first.`)
  check(`Total gzip ${extension}`, totals.get(extension), limit)
}
check('Total uncompressed static build', total, totalLimit)
