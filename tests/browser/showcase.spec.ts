import { expect, test, type Page } from '@playwright/test'
import metrics from '../../apps/showcase/src/data/metrics.json' with { type: 'json' }

const routes = async (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('aside a[href^="#/"], aside a[href^="/"]')].map(a => (a as HTMLAnchorElement).getAttribute('href')!.replace(/^#/, '')))

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow').toBe(true)
}

test('home states generated numbers and a live composed example', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('SwanLab Design System')
  // The "at a glance" figures come from scripts/showcase-metrics.mjs, never typed in.
  await expect(page.getByText(`${metrics.contrast.semantic.textPairs} 组`, { exact: true })).toBeVisible()
  await expect(page.getByText(String(metrics.tokens.leaves), { exact: true })).toBeVisible()
  await expect(page.getByText(String(metrics.components.count), { exact: true })).toBeVisible()
  await expect(page.locator('figure').getByRole('navigation', { name: '分页' })).toBeVisible()
  await expect(page.locator('figure').getByText('已完成').first()).toBeVisible()
  await expect(page.getByRole('link', { name: '#19' })).toHaveAttribute('href', /pull\/19$/)
  await expectNoOverflow(page)
  expect(errors).toEqual([])
})

test('the site-wide theme switch flips both style systems and survives a reload', async ({ page }) => {
  await page.goto('/#/components/pagination-bar')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-theme', 'boring')
  await expect(root).toHaveClass(/\blight\b/)
  const frame = page.locator('header.showcase-frame')
  const lightFrame = await frame.evaluate(node => getComputedStyle(node).backgroundColor)

  await page.getByRole('button', { name: '切换到深色' }).click()
  await expect(root).toHaveAttribute('data-theme', 'boring-dark')
  await expect(root).toHaveClass(/\bdark\b/)
  await expect(page.locator('html')).not.toHaveClass(/\blight\b/)
  await expect.poll(() => frame.evaluate(node => getComputedStyle(node).backgroundColor)).not.toBe(lightFrame)
  // --sl-* tokens and the raft-ui aliases both follow: paper and text.
  expect(await page.locator('article').evaluate(node => getComputedStyle(node).color)).toBe('oklch(0.93 0 0)')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'boring-dark')

  await page.getByRole('button', { name: '切换到浅色' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'boring')
})

test('every page in the sidebar renders, has no console errors and fits a phone', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', error => errors.push(String(error)))
  await page.goto('/')
  // Closed sections hide their rows; open every section before reading the routes.
  for (let i = 0; i < 20; i++) {
    const collapsed = page.locator('aside button[aria-expanded="false"]').first()
    if (!(await collapsed.count())) break
    await collapsed.click()
  }
  const paths = await routes(page)
  expect(paths.length).toBeGreaterThan(15)
  for (const path of paths) {
    await page.goto(`/#${path}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('text=Missing example')).toHaveCount(0)
    await expectNoOverflow(page)
  }
  expect(errors).toEqual([])

  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of paths) {
    await page.goto(`/#${path}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectNoOverflow(page)
  }
})

test('an example block pins light and dark side by side, opens a phone frame and shows its code', async ({ page }) => {
  await page.goto('/#/components/button')
  const block = page.locator('figure').first()
  await expect(block.locator('.theme-scope')).toHaveCount(1)
  await expect(block.getByRole('radio', { name: 'Page' })).toBeChecked()
  // The selected sticker is neutral ink in Boring; its label must be the inverse token, not ink on ink.
  expect(await block.getByRole('radio', { name: 'Page' }).evaluate(node => getComputedStyle(node).color)).toBe('rgb(255, 255, 255)')

  await block.getByRole('radio', { name: 'Both' }).click()
  await expect(block.locator('.theme-scope')).toHaveCount(2)
  await expect(block.locator('.theme-scope.light')).toHaveCount(1)
  await expect(block.locator('.theme-scope.dark')).toHaveCount(1)
  await expect(block.locator('.theme-scope.dark').first()).toHaveAttribute('data-theme', 'boring-dark')
  // The dark island really is dark on a light page.
  const backgrounds = await block.locator('.theme-scope').evaluateAll(nodes => nodes.map(node => getComputedStyle(node).backgroundColor))
  expect(backgrounds[0]).toBe('rgb(255, 255, 255)')
  expect(backgrounds[1]).toBe('oklch(0.235 0 0)')

  await block.getByRole('button', { name: '手机宽度' }).click()
  await expect(block.locator('iframe')).toHaveCount(2)
  await expect(block.locator('iframe').first()).toHaveAttribute('src', /embed=button%2Fvariants&mode=light/)

  await block.getByRole('button', { name: '显示代码' }).click()
  await expect(block.locator('pre')).toContainText(`import { Button } from '@swanlab/ui'`)
})

test('a component page names its status, the raft-ui trade-off and its import line', async ({ page }) => {
  await page.goto('/#/components/pagination-bar')
  await expect(page.locator('article header').getByText('产品在用')).toBeVisible()
  await expect(page.getByText('swanlab-web 在用')).toBeVisible()
  await expect(page.locator('code').filter({ hasText: 'import { PaginationBar } from "@swanlab/ui";' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '何时用' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '无障碍' })).toBeVisible()
  await expect(page.getByText('Do', { exact: true })).toBeVisible()
  await expect(page.getByText("Don't", { exact: true })).toBeVisible()

  await page.goto('/#/components/button')
  await expect(page.getByText('对照参考').first()).toBeVisible()
})

test('token and contrast tables show generated values, and the phone frame renders an example on its own', async ({ page }) => {
  await page.goto('/#/foundations/color')
  await expect(page.getByRole('cell', { name: '--sl-brand-400' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'text/default' })).toBeVisible()
  await expect(page.getByRole('cell', { name: '17.49:1' })).toBeVisible()
  await expect(page.getByRole('cell', { name: '--sl-chart-series-8' })).toBeVisible()

  await page.goto('/index.html?embed=button%2Fvariants&mode=dark')
  await expect(page.locator('body')).toHaveAttribute('data-standalone', '')
  await expect(page.getByRole('button', { name: '保存', exact: true })).toBeVisible()
  await expect(page.locator('header')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'boring-dark')
})
