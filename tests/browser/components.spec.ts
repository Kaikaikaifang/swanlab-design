import { expect, test, type Locator, type Page } from '@playwright/test'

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

  await page.getByRole('button', { name: 'Recharts' }).click()
  await expect(page.locator('#behavior-line-chart .recharts-wrapper')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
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

test('Recharts renders accessibly and synchronizes hover across two charts', async ({ page }) => {
  const started = Date.now()
  await page.getByRole('button', { name: 'Recharts' }).click()
  const primary = page.locator('#behavior-line-chart .recharts-wrapper')
  const secondary = page.locator('#behavior-line-chart-secondary .recharts-wrapper')
  await expect(primary).toBeVisible({ timeout: 10_000 })
  await expect(secondary).toBeVisible()
  console.log(`Recharts first visible render: ${Date.now() - started}ms`)

  await expect(primary.getByRole('application', { name: '折线图' })).toBeVisible()
  await expect(primary.locator('.recharts-line-curve').first()).toBeVisible()

  const box = await primary.boundingBox()
  if (!box) throw new Error('Primary Recharts chart has no layout box')
  await page.mouse.move(box.x + Math.min(200, box.width / 2), box.y + 80)
  await expect(primary.locator('.recharts-tooltip-wrapper')).toBeVisible()
  await expect(secondary.locator('.recharts-tooltip-wrapper')).toBeVisible()
  await expect(primary.locator('.recharts-tooltip-wrapper')).toContainText('loss')
  await expect(secondary.locator('.recharts-tooltip-wrapper')).toContainText('accuracy')
})

test('Recharts continuous refresh stays responsive and stops its timer cleanly', async ({ page }) => {
  await page.getByRole('button', { name: 'Recharts' }).click()
  await page.evaluate(() => {
    const durations: number[] = []
    ;(window as any).__longTasks = durations
    try {
      const observer = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) durations.push(entry.duration)
      })
      observer.observe({ entryTypes: ['longtask'] })
      ;(window as any).__longTaskObserver = observer
    } catch {
      ;(window as any).__longTasks = []
    }
  })

  await page.getByRole('button', { name: '持续刷新' }).click()
  await expect.poll(async () => {
    const text = await page.locator('span').filter({ hasText: 'renderer:' }).textContent()
    return Number(text?.match(/刷新次数：(\d+)/)?.[1] ?? 0)
  }, { timeout: 10_000 }).toBeGreaterThanOrEqual(10)
  await page.getByRole('button', { name: '停止刷新' }).click()

  const durations = await page.evaluate(() => (window as any).__longTasks as number[])
  expect(durations.every(duration => duration < 500)).toBe(true)
  const stoppedText = await page.locator('span').filter({ hasText: 'renderer:' }).textContent()
  await page.waitForTimeout(600)
  expect(await page.locator('span').filter({ hasText: 'renderer:' }).textContent()).toBe(stoppedText)
})

test('Recharts handles empty, single-point and missing-step data without NaN', async ({ page }) => {
  await page.getByRole('button', { name: 'Recharts' }).click()
  await expect(page.locator('#recharts-empty .recharts-wrapper')).toBeVisible()
  await expect(page.locator('#recharts-empty .recharts-line-curve')).toHaveCount(0)
  await expect(page.locator('#recharts-single .recharts-wrapper')).toBeVisible()
  expect(await page.locator('#recharts-single circle').count()).toBeGreaterThan(0)

  const paths = await page.locator('#behavior-line-chart-secondary path').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('d')).filter(Boolean),
  )
  expect(paths.every(path => !path.includes('NaN'))).toBe(true)
})

// ── Chart data correctness (Recharts adapter) ───────────────────────────────

/** Page x of one training step, read from the plot area the horizontal grid lines span. */
async function stepX(chart: Locator, step: number, min: number, max: number): Promise<number> {
  const [x1, x2] = await chart.locator('.recharts-cartesian-grid-horizontal line').first()
    .evaluate(line => [Number(line.getAttribute('x1')), Number(line.getAttribute('x2'))])
  const box = await chart.boundingBox()
  if (!box) throw new Error('Chart has no layout box')
  const x = box.x + x1 + ((step - min) / (max - min)) * (x2 - x1)
  return Math.min(Math.max(x, box.x + x1 + 0.5), box.x + x2 - 0.5)
}

const subpaths = (curve: Locator) => curve.getAttribute('d').then(d => d?.match(/M/g)?.length ?? 0)

test('Recharts synchronizes tooltips by training step and names the nearest step when one is missing', async ({ page }) => {
  const loss = page.locator('#recharts-sync-loss .recharts-wrapper')
  const accuracy = page.locator('#recharts-sync-accuracy .recharts-wrapper')
  await expect(loss.locator('.recharts-line-curve')).toBeVisible()
  await expect(accuracy.locator('.recharts-line-curve')).toBeVisible()
  // The fixtures sit below the fold; read coordinates only after the page has scrolled to them.
  await loss.scrollIntoViewIfNeeded()
  const box = (await loss.boundingBox())!
  const hoverLoss = async (step: number) => {
    await page.mouse.move(await stepX(loss, step, 0, 5), box.y + 60)
  }

  // loss rows are [0,1,2,3,4,5]; accuracy rows are [0,1,2,4,100,101] with values = array index.
  // Index sync showed accuracy row 4 (step 100) under loss step 4; the real step 4 value is 3.
  await hoverLoss(4)
  await expect(loss.locator('.recharts-tooltip-label')).toHaveText(/^4$/)
  await expect(loss.locator('.recharts-tooltip-item')).toHaveText(/loss : 4$/)
  await expect(accuracy.locator('.recharts-tooltip-label')).toHaveText(/^4$/)
  await expect(accuracy.locator('.recharts-tooltip-item')).toHaveText(/accuracy : 3$/)

  // loss has step 5, accuracy does not: the neighbour is named, never passed off as step 5.
  await hoverLoss(5)
  await expect(loss.locator('.recharts-tooltip-label')).toHaveText(/^5$/)
  await expect(accuracy.locator('.recharts-tooltip-label')).toHaveText(/^step 5 · 无数据点（最近 step 4）$/)
  await expect(accuracy.locator('.recharts-tooltip-item')).toHaveText(/accuracy : 3$/)
})

test('Recharts samples every series on common steps: complete curves stay unbroken, a real gap still breaks', async ({ page }) => {
  const continuous = page.locator('#recharts-common-steps .recharts-line-curve')
  await expect(continuous).toHaveCount(2)
  for (const curve of await continuous.all()) {
    // Two complete 0…1499 curves at a 300-point budget used to shatter into 191 and 192 fragments.
    expect(await subpaths(curve)).toBe(1)
  }

  const complete = page.locator('#recharts-real-gap .recharts-line-curve[stroke="var(--sl-chart-series-1)"]')
  const gapped = page.locator('#recharts-real-gap .recharts-line-curve[stroke="var(--sl-chart-series-2)"]')
  await expect(complete).toBeVisible()
  await expect(gapped).toBeVisible()
  expect(await subpaths(complete)).toBe(1)
  // The second curve really lacks steps 500–999: exactly one break, at that gap.
  expect(await subpaths(gapped)).toBe(2)
})

test('Recharts follows Boring light and dark series tokens', async ({ page }) => {
  await page.getByRole('button', { name: 'Recharts' }).click()
  const curve = page.locator('#behavior-line-chart .recharts-line-curve').first()
  await expect(curve).toBeVisible()
  expect(await curve.evaluate(node => getComputedStyle(node).stroke)).toBe('rgb(37, 99, 235)')

  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark'
    document.querySelectorAll('[data-theme]').forEach(node => { (node as HTMLElement).dataset.theme = 'dark' })
  })
  await expect.poll(() => curve.evaluate(node => getComputedStyle(node).stroke)).toBe('rgb(96, 165, 250)')
})

for (const theme of ['dark', 'boring-dark']) {
  test(`Recharts tooltip text stays readable on ${theme}`, async ({ page }) => {
    await page.getByRole('button', { name: 'Recharts' }).click()
    await page.evaluate(value => {
      const apply = (node: Element) => { (node as HTMLElement).dataset.theme = value }
      apply(document.documentElement)
      document.querySelectorAll('[data-theme]').forEach(apply)
    }, theme)

    const primary = page.locator('#behavior-line-chart .recharts-wrapper')
    const box = await primary.boundingBox()
    if (!box) throw new Error('Primary Recharts chart has no layout box')
    await page.mouse.move(box.x + Math.min(200, box.width / 2), box.y + 80)
    const tooltip = primary.locator('.recharts-default-tooltip')
    await expect(tooltip).toBeVisible()
    expect(await tooltip.evaluate(node => getComputedStyle(node).color)).toBe('rgb(250, 250, 249)')
    expect(await tooltip.evaluate(node => getComputedStyle(node).backgroundColor)).not.toBe('rgb(250, 250, 249)')
  })
}

test('Recharts tooltip stays inside a 296px chart container on Boring Dark', async ({ page }) => {
  await page.getByRole('button', { name: 'Recharts' }).click()
  await page.evaluate(() => {
    const apply = (node: Element) => { (node as HTMLElement).dataset.theme = 'boring-dark' }
    apply(document.documentElement)
    document.querySelectorAll('[data-theme]').forEach(apply)
    const container = document.querySelector('#behavior-line-chart') as HTMLElement
    container.style.width = '218px'
    container.style.overflow = 'hidden'
  })

  const primary = page.locator('#behavior-line-chart .recharts-wrapper')
  const secondary = page.locator('#behavior-line-chart-secondary .recharts-wrapper')
  await expect(primary).toBeVisible({ timeout: 10_000 })
  await expect(primary.locator('.recharts-line-curve').first()).toBeVisible()
  await expect(secondary).toBeVisible()
  // ResponsiveContainer re-measures asynchronously; hovering before it does lands outside the chart.
  await expect.poll(async () => Math.round((await primary.boundingBox())?.width ?? 0)).toBe(218)
  const box = await primary.boundingBox()
  if (!box) throw new Error('Primary Recharts chart has no layout box')
  await page.mouse.move(box.x + box.width - 30, box.y + 80)
  await page.waitForTimeout(150)

  const tooltip = primary.locator('.recharts-default-tooltip')
  const secondaryTooltip = secondary.locator('.recharts-default-tooltip')
  await expect(tooltip).toBeVisible()
  await expect(secondaryTooltip).toBeVisible()
  await expect(tooltip).toContainText('loss')
  await expect(secondaryTooltip).toContainText('accuracy')

  const chartRect = await primary.evaluate(node => {
    const { x, y, width, height } = node.getBoundingClientRect()
    return { x, y, width, height }
  })
  const tooltipRect = await tooltip.evaluate(node => {
    const { x, y, width, height } = node.getBoundingClientRect()
    return { x, y, width, height }
  })
  expect(tooltipRect.x).toBeGreaterThanOrEqual(chartRect.x)
  expect(tooltipRect.y).toBeGreaterThanOrEqual(chartRect.y)
  expect(tooltipRect.x + tooltipRect.width).toBeLessThanOrEqual(chartRect.x + chartRect.width)
  expect(tooltipRect.y + tooltipRect.height).toBeLessThanOrEqual(chartRect.y + chartRect.height)
  expect(await tooltip.evaluate(node => getComputedStyle(node).color)).toBe('rgb(250, 250, 249)')
})

test('Section keeps three columns wide and converges to one readable column at 390px', async ({ page }) => {
  const cards = page.locator('#section-fixture .section-card')
  await expect(cards).toHaveCount(3)
  expect(await cards.first().evaluate(node => getComputedStyle(node.parentElement!).gridTemplateColumns.split(' ').length)).toBe(3)

  await page.setViewportSize({ width: 390, height: 844 })
  expect(await cards.first().evaluate(node => getComputedStyle(node.parentElement!).gridTemplateColumns.split(' ').length)).toBe(1)
  expect((await cards.first().boundingBox())?.width).toBeGreaterThan(300)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('Section uses a decorative Lucide icon with currentColor and a native text label', async ({ page }) => {
  const button = page.getByRole('button', { name: '添加' })
  const icon = button.locator('svg')
  await expect(icon).toHaveAttribute('aria-hidden', 'true')
  await expect(icon).toHaveClass(/lucide-plus/)
  expect(await icon.evaluate(node => getComputedStyle(node).color)).toBe(await button.evaluate(node => getComputedStyle(node).color))
  expect(await button.textContent()).not.toContain('＋')
})

// ── Gallery page layer (utility CSS from the design system preset) ─────────

const galleryRoot = (page: Page) => page.locator('#root > div[data-theme]')

test('Button danger uses the strong danger tokens with explicit light and dark hover colors', async ({ page }) => {
  const danger = page.getByRole('button', { name: 'Danger' })
  const light = { surface: 'rgb(211, 47, 47)', foreground: 'rgb(250, 250, 250)', border: 'rgb(185, 28, 28)', hover: 'rgb(185, 28, 28)' }
  const dark = { surface: 'rgb(211, 47, 47)', foreground: 'rgb(250, 250, 250)', border: 'rgb(248, 113, 113)', hover: 'rgb(220, 38, 38)' }
  const cases = [
    { theme: 'boring', ...light },
    { theme: 'boring-dark', ...dark },
    { theme: 'light', ...light },
    { theme: 'dark', ...dark },
  ]

  for (const expected of cases) {
    await page.evaluate(theme => {
      document.documentElement.setAttribute('data-theme', theme)
      document.querySelectorAll('[data-theme]').forEach(node => node.setAttribute('data-theme', theme))
    }, expected.theme)

    const read = () => danger.evaluate(node => {
      const style = getComputedStyle(node)
      return { background: style.backgroundColor, color: style.color, border: style.borderTopColor }
    })
    await expect.poll(read).toEqual({ background: expected.surface, color: expected.foreground, border: expected.border })
    await danger.hover()
    await expect.poll(async () => (await read()).background).toBe(expected.hover)
    await page.mouse.move(0, 0)
    await expect.poll(async () => (await read()).background).toBe(expected.surface)
  }
})

test('Button and Section header use neutral focus rings and keep compact desktop targets', async ({ page }) => {
  const primary = page.getByRole('button', { name: 'Primary' })
  await primary.evaluate(node => node.focus({ preventScroll: true }))
  expect(await primary.evaluate(node => getComputedStyle(node).outlineColor)).toBe('oklch(0.14 0 0)')

  const add = page.getByRole('button', { name: '添加' })
  const collapse = page.getByRole('button', { name: '折叠' })
  await add.evaluate(node => node.focus({ preventScroll: true }))
  expect(await add.evaluate(node => getComputedStyle(node).outlineColor)).toBe('oklch(0.14 0 0)')
  await collapse.evaluate(node => node.focus({ preventScroll: true }))
  expect(await collapse.evaluate(node => getComputedStyle(node).outlineColor)).toBe('oklch(0.14 0 0)')
  expect(Math.round((await collapse.boundingBox())!.height)).toBe(20)
})

test.describe('coarse pointer targets', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('Button and Section header actions are 44px without horizontal overflow', async ({ page }) => {
    for (const name of ['Primary', '添加', '折叠']) {
      const control = page.getByRole('button', { name })
      await expect(control).toBeVisible()
      const box = (await control.boundingBox())!
      expect(box.width, `${name} width`).toBeGreaterThanOrEqual(44)
      expect(box.height, `${name} height`).toBeGreaterThanOrEqual(44)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
})

test('gallery page layer carries the token surface, spacing and fonts', async ({ page }) => {
  const root = galleryRoot(page)
  // Before apps/docs wired presetSwanLab() these utilities were inert: no padding, no page
  // surface, browser defaults everywhere, while every component-level check stayed green.
  const styles = await root.evaluate(node => {
    const computed = getComputedStyle(node)
    return { padding: computed.padding, background: computed.backgroundColor, color: computed.color, font: computed.fontFamily }
  })
  expect(styles.padding).toBe('32px')
  expect(styles.background).toBe('rgb(255, 255, 255)') // --sl-surface-default, Boring
  expect(styles.color).toBe('oklch(0.14 0 0)') // --sl-text-default
  expect(styles.font).toContain('Space Grotesk') // --sl-font-sans
  expect(await page.locator('section').first().evaluate(node => getComputedStyle(node).marginBottom)).toBe('40px')
  expect(await page.locator('h2').first().evaluate(node => getComputedStyle(node).marginBottom)).toBe('16px')
  expect(await page.locator('.flex.flex-wrap').first().evaluate(node => getComputedStyle(node).display)).toBe('flex')
})

test('gallery page surface and text follow data-theme=boring-dark', async ({ page }) => {
  const root = galleryRoot(page)
  await page.evaluate(() => {
    const apply = (node: Element) => node.setAttribute('data-theme', 'boring-dark')
    apply(document.documentElement)
    document.querySelectorAll('[data-theme]').forEach(apply)
  })
  await expect.poll(() => root.evaluate(node => getComputedStyle(node).backgroundColor)).toBe('oklch(0.235 0 0)')
  expect(await root.evaluate(node => getComputedStyle(node).color)).toBe('oklch(0.93 0 0)')
  expect(await page.locator('p.text-sm').first().evaluate(node => getComputedStyle(node).color)).toBe('oklch(0.7 0 0)')
})
