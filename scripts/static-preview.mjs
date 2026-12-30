import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { once } from 'node:events'

const mime = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

export async function startPreview(prefix = '/') {
  const root = resolve('dist')
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1')
      if (!url.pathname.startsWith(prefix)) return response.writeHead(404).end()
      const path = resolve(root, decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html')
      if (!path.startsWith(root + sep)) return response.writeHead(404).end()
      const body = await readFile(path)
      return response
        .writeHead(200, { 'content-type': mime[extname(path)] ?? 'application/octet-stream' })
        .end(body)
    } catch (error) {
      return response.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return {
    url: new URL(`http://127.0.0.1:${server.address().port}${prefix}`),
    close: () =>
      new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))),
  }
}
