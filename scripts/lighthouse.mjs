import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import lighthouse from 'lighthouse'
import { startPreview } from './static-preview.mjs'

const thresholds = {
  performance: 0.85,
  accessibility: 0.95,
  'best-practices': 0.9,
  seo: 0.9,
}

const preview = await startPreview('/first-boot/')
try {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || chromium.executablePath()
  const { launch } = await import('chrome-launcher')
  const browserInstance = await launch({
    chromePath: executablePath,
    chromeFlags: ['--headless', '--no-sandbox', '--disable-dev-shm-usage'],
    logLevel: 'error',
    handleSIGINT: false,
  })
  try {
    const result = await lighthouse(preview.url.href, {
      port: browserInstance.port,
      output: ['html', 'json'],
      logLevel: 'error',
      onlyCategories: Object.keys(thresholds),
    })
    if (!result || result.lhr.runtimeError) {
      throw new Error(result?.lhr.runtimeError?.message || 'No Lighthouse result')
    }
    await mkdir('test-results/lighthouse', { recursive: true })
    await writeFile('test-results/lighthouse/report.html', result.report[0])
    await writeFile('test-results/lighthouse/report.json', result.report[1])
    for (const [category, minimum] of Object.entries(thresholds)) {
      const score = result.lhr.categories[category].score
      console.log(`${category}: ${score} (minimum ${minimum})`)
      if (score === null || score < minimum) process.exitCode = 1
    }
  } finally {
    await browserInstance.kill()
  }
} finally {
  await preview.close()
}
