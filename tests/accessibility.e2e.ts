import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('checks accessible names, structure and contrast in the main UI states', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toBeVisible()
  await page.locator('#diagnostic > details > summary').click()
  await page.getByText('Вставить отчёт вручную', { exact: true }).click()
  await page.getByText('Посмотреть команду', { exact: true }).click()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
  ).toEqual([])
})

test('suppresses motion when the viewer prefers reduced motion', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.interactive')).toBeVisible()
  await expect(page.locator('.hero .cursor')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
})

test.describe('standard motion', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('allows the cursor animation with standard motion', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.interactive')).toBeVisible()
    await expect(page.locator('.hero .cursor')).not.toHaveCSS('animation-name', 'none')
    await page.locator('#diagnostic > details > summary').click()
    await expect(page.getByRole('button', { name: 'Копировать команду' })).toBeVisible()
  })
})
