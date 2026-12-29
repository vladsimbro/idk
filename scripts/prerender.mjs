import { readFile, writeFile, rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { render } from '../.ssr/entry-server.js'
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const version = process.env.BUILD_VERSION || pkg.version
let history = []
try {
  history = execFileSync('git', ['log', '-8', '--format=%as%x09%s'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  })
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [date, ...subject] = line.split('\t')
      return { date, subject: subject.join('\t') }
    })
} catch {}
const html = await readFile('dist/index.html', 'utf8')
if (!html.includes('<!--app-html-->')) throw Error('SSR placeholder missing')
await writeFile(
  'dist/index.html',
  html
    .replace('<!--app-html-->', await render())
    .replace('</head>', `<meta name="fb-version" content="${version}"></head>`),
)
await writeFile(
  'dist/version.json',
  JSON.stringify({ version, commit: process.env.GITHUB_SHA || '', built: new Date().toISOString(), history }),
)
await rm('.ssr', { recursive: true, force: true })
