import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('offset and cursor pagination stay controlled with accessible loading states', async ({ page }) => {
  const offset = page.getByRole('navigation', { name: '分页' }).first()
  await expect(offset.getByText('第 1–20 条，共 231 条')).toBeVisible()
  await offset.getByRole('button', { name: '下一页' }).click()
  await expect(offset.getByText('第 21–40 条，共 231 条')).toBeVisible()
  await expect(offset.getByText('第 2 / 12 页')).toHaveAttribute('aria-current', 'page')
  await offset.getByRole('button', { name: '上一页' }).click()
  await expect(offset.getByText('第 1 / 12 页')).toBeVisible()

  await page.getByRole('button', { name: '下一页' }).nth(1).click()
  await expect(page.getByText('模拟请求序号：2 / 5（仅用于演示 hasPrevious / hasNext）')).toBeVisible()

  const loading = page.getByRole('navigation', { name: '分页' }).filter({ hasText: '第 41–60 条，共 160 条' })
  await expect(loading).toHaveAttribute('aria-busy', 'true')
  await expect(loading.getByRole('button', { name: '上一页' })).toBeDisabled()
  await expect(loading.getByRole('button', { name: '下一页' })).toBeDisabled()
})

test('Tabs switch state and keep a neutral keyboard focus ring', async ({ page }) => {
  const chart = page.getByRole('tab', { name: '图表' })
  await chart.click()
  await expect(chart).toHaveAttribute('aria-selected', 'true')
  await expect.poll(() => chart.evaluate(node => getComputedStyle(node).color)).toBe('oklch(0.14 0 0)')

  await page.keyboard.press('Tab')
  await chart.evaluate(node => node.focus({ preventScroll: true }))
  expect(await chart.evaluate(node => node.matches(':focus-visible'))).toBe(true)
  expect(await chart.evaluate(node => getComputedStyle(node).outlineColor)).toBe('oklch(0.14 0 0)')
})

for (const { name, theme, expected } of [
  { name: 'Boring light', theme: 'boring', expected: '0.14' },
  { name: 'Boring dark', theme: 'boring-dark', expected: '0.93' },
  { name: 'host light', theme: 'light', expected: '0.14' },
  { name: 'host dark', theme: 'dark', expected: '0.93' },
  { name: 'missing theme', theme: null, expected: '0.14' },
]) {
  test(`${name}: selected tab and focus never fall back to yellow`, async ({ page }) => {
    const chart = page.getByRole('tab', { name: '图表' })
    await chart.click()
    await page.evaluate(value => {
      const apply = (node: Element) => {
        if (value === null) node.removeAttribute('data-theme')
        else node.setAttribute('data-theme', value)
      }
      apply(document.documentElement)
      document.querySelectorAll('[data-theme]').forEach(apply)
    }, theme)

    await expect.poll(() => chart.evaluate(node => getComputedStyle(node).color)).toBe(`oklch(${expected} 0 0)`)
    await chart.evaluate(node => node.focus({ preventScroll: true }))
    expect(await chart.evaluate(node => getComputedStyle(node).outlineColor)).toBe(`oklch(${expected} 0 0)`)
  })
}

test('390px keeps the page inside the viewport and pagination targets at 44px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  const heights = await page.getByRole('navigation', { name: '分页' }).evaluateAll(navigations =>
    navigations.flatMap(navigation => [...navigation.querySelectorAll('button')].map(button => Math.round(button.getBoundingClientRect().height))),
  )
  expect([...new Set(heights)]).toEqual([44])
})

test('LineChart renders the 1,500-point data contract within its sampling budget', async ({ page }) => {
  const chart = page.locator('#behavior-line-chart')
  const path = chart.locator('path').first()
  const commands = await path.getAttribute('d')
  expect(commands?.match(/[ML]/g)).toHaveLength(300)
  expect(await path.getAttribute('stroke')).toBe('var(--sl-chart-series-1)')
  expect(await path.evaluate(node => getComputedStyle(node).stroke)).toBe('rgb(37, 99, 235)')
  await expect(chart.getByRole('img', { name: '折线图' })).toBeVisible()
})

test('Section uses a decorative Lucide icon with currentColor and a native text label', async ({ page }) => {
  const button = page.getByRole('button', { name: '添加' })
  const icon = button.locator('svg')
  await expect(icon).toHaveAttribute('aria-hidden', 'true')
  await expect(icon).toHaveClass(/lucide-plus/)
  expect(await icon.evaluate(node => getComputedStyle(node).color)).toBe(await button.evaluate(node => getComputedStyle(node).color))
  expect(await button.textContent()).not.toContain('＋')
})
