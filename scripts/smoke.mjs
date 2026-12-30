import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { startPreview } from './static-preview.mjs'

const packageData = JSON.parse(await readFile('package.json', 'utf8'))
const expectedVersion = process.env.BUILD_VERSION || packageData.version
const preview = await startPreview('/first-boot/')
try {
  const response = await fetch(preview.url)
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.match(html, /<html lang="ru">/)
  for (const id of ['main', 'diagnostic', 'steps', 'settings', 'extras']) {
    assert.ok(html.includes(`id="${id}"`), `Pre-rendered section missing: ${id}`)
  }
  assert.ok(html.includes(`name="fb-version" content="${expectedVersion}"`))
  const script = html.match(/<script\b[^>]+src="([^"]+)"/)?.[1]
  assert.ok(script, 'Client entry is missing')
  const scriptUrl = new URL(script, preview.url)
  assert.equal(scriptUrl.origin, preview.url.origin)
  assert.ok(scriptUrl.pathname.startsWith('/first-boot/assets/'))
  assert.match((await fetch(scriptUrl)).headers.get('content-type'), /javascript/)
  const stylesheet = html.match(/<link\b[^>]+rel="stylesheet"[^>]+href="([^"]+)"/)?.[1]
  assert.ok(stylesheet, 'Stylesheet is missing')
  const styleResponse = await fetch(new URL(stylesheet, preview.url))
  assert.equal(styleResponse.status, 200)
  assert.match(styleResponse.headers.get('content-type'), /text\/css/)
  const versionResponse = await fetch(new URL('version.json', preview.url))
  assert.equal(versionResponse.status, 200)
  const { version, history } = await versionResponse.json()
  assert.equal(version, expectedVersion)
  assert.ok(Array.isArray(history))
  console.log(`Static build and relative assets verified for ${preview.url.pathname} (v${version})`)
} finally {
  await preview.close()
}
