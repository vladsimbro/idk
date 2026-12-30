import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('persists required and optional steps and resets progress', async ({ page }) => {
  await page.goto('/')
  const required = page.getByRole('checkbox', { name: 'Обновления Windows: выполнено' })
  const optional = page.getByRole('checkbox', { name: 'Проверка winget: выполнено' })
  const progress = page.getByRole('progressbar', { name: 'Прогресс установки' })

  await expect(progress).toHaveAttribute('aria-valuenow', '0')
  await page.getByText('По необходимости', { exact: true }).click()
  await optional.check()
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
  await required.check()
  await expect(progress).toHaveAttribute('aria-valuenow', '25')
  await page.reload()

  await expect(required).toBeChecked()
  await page.getByText('По необходимости', { exact: true }).click()
  await expect(optional).toBeChecked()
  await expect(progress).toHaveAttribute('aria-valuenow', '25')

  await page.getByText('Управление прогрессом', { exact: true }).click()
  await page.getByRole('button', { name: 'Сбросить обязательные' }).click()
  await expect(required).not.toBeChecked()
  await expect(optional).toBeChecked()
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
  await page.reload()
  await expect(required).not.toBeChecked()
  await page.getByText('По необходимости', { exact: true }).click()
  await expect(optional).toBeChecked()
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('serves readable static instructions and expandable commands', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /Подготовка системы/ })).toBeVisible()
    await page.locator('#diagnostic > details > summary').click()
    await page.getByText('Посмотреть команду', { exact: true }).click()
    await expect(page.locator('#diagnostic code')).toContainText('Get-CimInstance Win32_Processor')
    await expect(page.getByText(/При отключённом JavaScript/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Получить результат' })).toBeHidden()

    const update = page.locator('#step-update')
    await update.getByText('Обновления Windows', { exact: true }).click()
    await expect(update.getByRole('link', { name: /Инструкция Microsoft/ })).toBeVisible()
    await update.getByText('Команда для CMD', { exact: true }).click()
    await expect(update.locator('code')).toHaveText('start ms-settings:windowsupdate')
  })
})

test('validates manual reports and downloads a readable TXT', async ({ page }) => {
  await page.goto('/')
  await page.locator('#diagnostic > details > summary').click()
  await page.getByText('Вставить отчёт вручную', { exact: true }).click()
  const input = page.getByRole('textbox', { name: 'Отчёт о комплектующих' })
  const analyze = page.getByRole('button', { name: 'Показать комплектующие' })

  await input.fill('Не JSON')
  await analyze.click()
  await expect(page.getByText(/Не удалось распознать отчёт/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Скачать TXT' })).toBeHidden()

  const report = { CPU: [{ Name: 'Sample processor' }], GPU: [{ Name: 'Sample graphics' }], RAM_GB: 16 }
  await input.fill(`C:\\> scan\n${JSON.stringify(report)}\nDONE. Report copied.`)
  await analyze.click()
  await expect(page.getByText(/Не удалось распознать отчёт/)).toBeHidden()
  await expect(page.getByText('Sample processor', { exact: true })).toBeVisible()
  await expect(page.getByText(/Sample graphics · VRAM/)).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Скачать TXT' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('FIRST-BOOT-PC.txt')
  expect(await readFile(await download.path(), 'utf8')).toContain('Процессор: Sample processor\r\n')

  await page.getByRole('button', { name: 'Очистить результат' }).click()
  await expect(input).toHaveValue('')
  await expect(page.getByText('Sample processor', { exact: true })).toBeHidden()
})

test('switches presets and collapses the active selection', async ({ page }) => {
  await page.goto('/#extras')
  const presets = page.locator('.preset-panel')
  const gaming = presets.getByRole('button', { name: 'Игровой ПК' })
  const minimal = presets.getByRole('button', { name: 'Минимальный' })

  await gaming.click()
  await expect(gaming).toHaveAttribute('aria-pressed', 'true')
  await expect(presets.getByRole('link', { name: /Discord/ })).toBeVisible()
  await minimal.click()
  await expect(gaming).toHaveAttribute('aria-pressed', 'false')
  await expect(minimal).toHaveAttribute('aria-pressed', 'true')
  await expect(presets.getByRole('link', { name: /Discord/ })).toBeHidden()
  await expect(presets.getByRole('link', { name: /7-Zip/ })).toBeVisible()
  await expect(presets.getByRole('link')).toHaveCount(2)
  await minimal.click()
  await expect(minimal).toHaveAttribute('aria-pressed', 'false')
  await expect(presets.getByRole('link')).toHaveCount(0)
})

test('fits the expanded command and mobile navigation into a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: /Разделы сайта/ })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const nav = page.getByRole('navigation', { name: 'Разделы сайта' })
  await nav.getByRole('link', { name: 'Комплектующие' }).click()
  await expect(page).toHaveURL(/#diagnostic$/)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await page.getByText('Посмотреть команду', { exact: true }).click()
  await expect(page.locator('#diagnostic code')).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    )
    .toBe(0)
})

test('shows a contextual guide, remembers dismissals and honours the guide toggle', async ({ page }) => {
  await page.goto('/')
  const heading = page.getByRole('heading', { name: 'Комплектующие компьютера' })
  await heading.scrollIntoViewIfNeeded()
  const guide = page.getByRole('complementary', { name: 'Подсказка' })
  const hardwareHint = guide.getByText(/Не знаешь своё железо/)
  await expect(hardwareHint).toBeVisible()
  await guide.getByRole('button', { name: 'Понятно' }).click()

  await page.reload()
  await heading.scrollIntoViewIfNeeded()
  await expect(hardwareHint).toBeHidden()

  await page.locator('.help-menu:not(.progress-actions) > summary').click()
  await page.getByRole('button', { name: 'Отключить подсказки' }).click()
  await heading.scrollIntoViewIfNeeded()
  await expect(guide).toBeHidden()
  await page.reload()
  await page.locator('.help-menu:not(.progress-actions) > summary').click()
  const enable = page.getByRole('button', { name: 'Включить подсказки' })
  await expect(enable).toBeVisible()

  await enable.click()
  await expect(hardwareHint).toBeHidden()
  await page.getByText('Обновления Windows', { exact: true }).scrollIntoViewIfNeeded()
  await expect(guide.getByText('Нажми на заголовок, чтобы увидеть подробности.')).toBeVisible()
})

test('offers a newer version and lets the user dismiss the notice', async ({ page }) => {
  await page.route('**/version.json', (route) =>
    route.fulfill({
      json: { version: '999.0.0', history: [{ date: '2026-12-29', subject: 'Проверка релиза' }] },
    }),
  )
  await page.goto('/')
  await expect(page.getByText('Доступно обновление сайта', { exact: true })).toBeVisible()
  await expect(page.getByText('Доступна версия 999.0.0', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Позже' }).click()
  await expect(page.getByText('Доступно обновление сайта', { exact: true })).toBeHidden()

  await page.getByText('Журнал изменений', { exact: true }).click()
  await expect(page.getByText('2026-12-29 · Проверка релиза', { exact: true })).toBeVisible()
})

test('hydrates the pre-rendered page without browser errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (
      message.type() === 'error' ||
      (message.type() === 'warning' && /hydration|mismatch/i.test(message.text()))
    )
      errors.push(message.text())
  })
  await page.goto('/')
  await expect(page.locator('.interactive')).toBeVisible()
  await page.locator('#diagnostic > details > summary').click()
  await expect(page.getByRole('button', { name: 'Копировать команду' })).toBeVisible()
  expect(errors).toEqual([])
})

test('keeps mandatory checks first, programs unique and cleanup last', async ({ page }) => {
  await page.goto('/')
  const requiredIds = await page
    .locator('#steps .step.required')
    .evaluateAll((elements) => elements.map((element) => element.id))
  expect(requiredIds).toEqual(['step-update', 'step-drivers', 'step-gpu', 'step-check'])
  expect(
    await page.locator('main section[id]').evaluateAll((elements) => elements.map((element) => element.id)),
  ).toEqual(['steps', 'settings', 'extras', 'maintenance', 'diagnostic', 'network', 'changelog'])
  const names = await page.locator('.catalog article h3').allTextContents()
  expect(new Set(names.map((name) => name.trim().toLowerCase())).size).toBe(names.length)
  expect(names).toContain('Steam')
  expect(names).toContain('Google Chrome')
  expect(await page.locator('#steps #step-steam, #steps #step-chrome').count()).toBe(0)
})

test('preserves legacy Steam/Chrome optional marks and does not count them as mandatory', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('ready-done', JSON.stringify({ steam: true, chrome: true, update: true })),
  )
  await page.goto('/#extras')
  const progress = page.getByRole('progressbar')
  await expect(progress).toHaveAttribute('aria-valuenow', '25')
  await page.locator('.catalog summary').filter({ hasText: 'Игры' }).click()
  await expect(page.getByRole('checkbox', { name: 'Steam: установлено' })).toBeChecked()
  await page.getByRole('checkbox', { name: 'Steam: установлено' }).uncheck()
  await expect(progress).toHaveAttribute('aria-valuenow', '25')
})

test('no JavaScript on a narrow phone still provides navigation and readable rows', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  })
  const page = await context.newPage()
  await page.goto('/')
  await page.getByRole('button', { name: /Разделы сайта/ }).click()
  await expect(
    page.getByRole('navigation', { name: 'Разделы сайта' }).getByRole('link', { name: 'План установки' }),
  ).toBeVisible()
  await page.locator('#step-update .step-detail > summary').click()
  await page.locator('#step-update').getByText('Команда для CMD', { exact: true }).click()
  await expect(page.locator('#step-update code')).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBe(0)
  await context.close()
})

test('offers Happ directly when individual download links are inaccessible', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#network')
  await expect(section.getByRole('heading', { name: 'Не открываются ссылки?' })).toBeVisible()
  await section.locator('summary').click()
  await expect(section.getByRole('link', { name: 'Скачать Happ x64 ↓' })).toBeVisible()
  await expect(section.getByText('Нет подключения к интернету?', { exact: true })).toHaveCount(0)
})

test('driver sources cover chipset, OEM, connectivity, storage and peripherals', async ({ page }) => {
  await page.goto('/')
  const item = page.locator('#step-drivers')
  await item.locator('.step-detail>summary').click()
  const groups = item.locator('.driver-group')
  await expect(groups).toHaveCount(5)
  for (const summary of await groups.locator('summary').all()) await summary.click()
  for (const name of [
    'ASUS',
    'MSI',
    'AMD — чипсеты',
    'Intel — центр загрузок',
    'Realtek',
    'Samsung SSD',
    'Logitech',
  ]) {
    await expect(item.getByRole('link', { name: name + ' ↗', exact: true })).toBeVisible()
  }
  expect(await item.locator('.driver-links a').count()).toBe(22)
})

test('settings expand independently and catalog rows fit a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/#settings')
  const rows = page.locator('.setting-row')
  await expect(rows).toHaveCount(6)
  await expect(page.getByRole('link', { name: 'Открыть параметры ↗' })).toHaveCount(0)
  await rows.first().locator('summary').first().click()
  await expect(rows.first().getByRole('link', { name: 'Открыть параметры ↗' })).toBeVisible()
  await expect(rows.first().locator('code')).toHaveText('start ms-settings:display-advanced')
  await page.locator('.catalog summary').filter({ hasText: 'Работа' }).click()
  await expect(page.locator('.catalog .program-row:visible')).toHaveCount(8)
  await expect(page.getByRole('link', { name: 'Сайт LibreOffice' })).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBe(0)
})

test('reset preserves optional marks and supports undo', async ({ page }) => {
  await page.goto('/')
  const required = page.getByRole('checkbox', { name: 'Обновления Windows: выполнено' })
  await required.check()
  await page.getByText('Управление прогрессом', { exact: true }).click()
  await page.getByRole('button', { name: 'Сбросить обязательные' }).click()
  await expect(required).not.toBeChecked()
  await page.getByRole('button', { name: 'Отменить' }).click()
  await expect(required).toBeChecked()
})

test('clipboard error preserves the previous successful report', async ({ page }) => {
  await page.goto('/')
  await page.locator('#diagnostic > details > summary').click()
  await page.getByText('Вставить отчёт вручную', { exact: true }).click()
  await page
    .getByRole('textbox', { name: 'Отчёт о комплектующих' })
    .fill(
      JSON.stringify({ CPU: [{ Name: 'Sample processor' }], GPU: [{ Name: 'Sample graphics' }], RAM_GB: 16 }),
    )
  await page.getByRole('button', { name: 'Показать комплектующие' }).click()
  await expect(page.getByText('Sample processor', { exact: true })).toBeVisible()
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        readText: async () => {
          throw new DOMException('Denied', 'NotAllowedError')
        },
      },
    }),
  )
  await page.getByRole('button', { name: 'Получить результат' }).click()
  await expect(page.getByText('Sample processor', { exact: true })).toBeVisible()
})

test('mobile menu closes with Escape and keeps focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: /Разделы сайта/ })
  await toggle.click()
  await page.getByRole('link', { name: 'Комплектующие', exact: true }).focus()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toBeFocused()
})

test('keeps task sections in a single readable column and tools separate', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const bounds = await page
    .locator('#steps, #settings, #extras, #maintenance, .tools-panel')
    .evaluateAll((sections) =>
      sections.map((section) => {
        const { x, y, width, bottom } = section.getBoundingClientRect()
        return { x, y, width, bottom }
      }),
    )
  for (let i = 1; i < bounds.length; i++) {
    expect(bounds[i].x).toBeCloseTo(bounds[0].x, 0)
    expect(bounds[i].width).toBeCloseTo(bounds[0].width, 0)
    expect(bounds[i].y).toBeGreaterThan(bounds[i - 1].bottom)
  }
  const guide = page.getByRole('complementary', { name: 'Подсказка' })
  await expect(guide.getByText('Нажми на заголовок, чтобы увидеть подробности.')).toBeVisible()
  await expect(guide.getByText('Команду можно скопировать одним нажатием.')).toBeHidden()
})
