import { expect, test, type Locator, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import metrics from '../../apps/showcase/src/data/metrics.json' with { type: 'json' }
// The token-level contrast check's own states and values: the browser measurement below
// must agree with what `pnpm tokens:contrast` computes from tokens.json.
import { CONTRAST_STATES, tokenValue } from '../../scripts/check-semantic-contrast.mjs'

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
  await expect(page.getByRole('link', { name: '#24' })).toHaveAttribute('href', /pull\/24$/)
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

type FrameState = { attr: string | null; cls: string; bg: string; color: string }
const frameState = (frame: any): Promise<FrameState> =>
  frame.evaluate(() => {
    const scope = document.querySelector('.theme-scope') ?? document.body
    const style = getComputedStyle(scope)
    return { attr: document.documentElement.getAttribute('data-theme'), cls: document.documentElement.className, bg: style.backgroundColor, color: style.color }
  })
const frameFor = (page: Page, path: string, mode: string, kind: string) =>
  page.frames().find(frame => frame.url().includes(`embed=${encodeURIComponent(path)}&mode=${mode}&frame=${kind}`))
/** A frame appears once its document loads; wait for it rather than reading a snapshot. */
async function expectFrame(page: Page, path: string, mode: string, kind: string) {
  await expect.poll(() => Boolean(frameFor(page, path, mode, kind))).toBe(true)
  return frameFor(page, path, mode, kind)!
}

test('an example block pins light and dark in frames of their own, opens a phone frame and shows its code', async ({ page }) => {
  await page.goto('/#/components/button')
  const block = page.locator('figure').first()
  // Page mode renders inline and follows the site; the selected toolbar label is inverse ink.
  await expect(block.getByRole('radio', { name: 'Page' })).toBeChecked()
  expect(await block.getByRole('radio', { name: 'Page' }).evaluate(node => getComputedStyle(node).color)).toBe('rgb(255, 255, 255)')
  await expect(block.locator('iframe')).toHaveCount(0)
  await expect(block.getByRole('button', { name: '保存', exact: true })).toBeVisible()

  // Both: one frame per mode, each with the theme on its own <html> — a light island on a
  // light page, a dark one beside it.
  await block.getByRole('radio', { name: 'Both' }).click()
  await expect(block.locator('iframe[data-example-frame]')).toHaveCount(2)
  const light = await expectFrame(page, 'button/variants', 'light', 'island')
  const dark = await expectFrame(page, 'button/variants', 'dark', 'island')
  await light.waitForSelector('button')
  await dark.waitForSelector('button')
  expect(await frameState(light)).toMatchObject({ attr: 'boring', cls: 'light', bg: 'rgb(255, 255, 255)', color: 'oklch(0.14 0 0)' })
  expect(await frameState(dark)).toMatchObject({ attr: 'boring-dark', cls: 'dark', bg: 'oklch(0.235 0 0)', color: 'oklch(0.93 0 0)' })
  // The island frames size to their content instead of scrolling.
  const island = block.locator('iframe[data-example-frame]').first()
  await expect.poll(async () => (await island.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(160)
  expect((await island.boundingBox())!.height).toBeLessThan(240)
  expect(await light.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')

  // Phone: the same composition in a 375px frame so media queries see a phone.
  await block.getByRole('button', { name: '手机宽度' }).click()
  const phoneFrames = block.locator('iframe[data-example-frame]')
  await expect(phoneFrames).toHaveCount(2)
  await expect(phoneFrames.first()).toHaveAttribute('src', /embed=button%2Fvariants&mode=light&frame=phone/)
  expect((await phoneFrames.first().boundingBox())!.width).toBeLessThanOrEqual(375)
  await block.getByRole('radio', { name: 'Page' }).click()
  await expect(phoneFrames).toHaveCount(1)

  await block.getByRole('button', { name: '显示代码' }).click()
  await expect(block.locator('pre')).toContainText(`import { Button } from '@swanlab/ui'`)
})

test('a Light frame is light on a dark page, and a Dark frame dark on a light page', async ({ page }) => {
  await page.goto('/#/components/button')
  await page.getByRole('button', { name: '切换到深色' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'boring-dark')
  const block = page.locator('figure').first()
  await block.getByRole('radio', { name: 'Light' }).click()
  const light = await expectFrame(page, 'button/variants', 'light', 'island')
  await light.waitForSelector('button')
  expect(await frameState(light)).toMatchObject({ attr: 'boring', bg: 'rgb(255, 255, 255)', color: 'oklch(0.14 0 0)' })
  // The page around the frame stays dark.
  expect(await page.locator('article').evaluate(node => getComputedStyle(node).color)).toBe('oklch(0.93 0 0)')

  // The second example on the page toggles independently.
  const second = page.locator('figure').nth(1)
  await second.getByRole('radio', { name: 'Both' }).click()
  await expect(second.locator('iframe[data-example-frame]')).toHaveCount(2)
  await expect(block.locator('iframe[data-example-frame]')).toHaveCount(1)

  await page.getByRole('button', { name: '切换到浅色' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'boring')
  await block.getByRole('radio', { name: 'Dark' }).click()
  const dark = await expectFrame(page, 'button/variants', 'dark', 'island')
  await dark.waitForSelector('button')
  expect(await frameState(dark)).toMatchObject({ attr: 'boring-dark', bg: 'oklch(0.235 0 0)', color: 'oklch(0.93 0 0)' })
})

test('Raft artifact previews avoid nested frames and keep light and dark islands readable', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(String(error)))
  await page.addInitScript(() => {
    // Raft's artifact sandbox exposes porthole and rejects nested frame creation.
    Object.defineProperty(window, 'porthole', {
      configurable: true,
      value: {
        use: async (capability: string) => capability === 'clipboard'
          ? { copy: async (text: string) => { (window as any).__artifactCopy = text } }
          : null,
      },
    })
    const createElement = document.createElement.bind(document)
    document.createElement = ((tagName: string, options?: ElementCreationOptions) => {
      if (tagName.toLowerCase() === 'iframe') {
        throw new DOMException("Frame elements aren't available here", 'NotSupportedError')
      }
      return createElement(tagName, options)
    }) as typeof document.createElement
  })
  await page.setViewportSize({ width: 653, height: 844 })
  await page.goto('/#/components/button')
  const block = page.locator('figure').first()

  await block.getByRole('radio', { name: 'Both' }).click()
  const previews = block.locator('[data-example-preview]')
  await expect(previews).toHaveCount(2)
  await expect(block.locator('iframe')).toHaveCount(0)
  const light = block.locator('[data-example-preview="light"]')
  const dark = block.locator('[data-example-preview="dark"]')
  await expect(light.getByRole('button', { name: '保存', exact: true })).toBeVisible()
  await expect(dark.getByRole('button', { name: '保存', exact: true })).toBeVisible()
  expect(await light.evaluate(node => ({
    attr: node.getAttribute('data-theme'),
    bg: getComputedStyle(node).backgroundColor,
    color: getComputedStyle(node).color,
  }))).toMatchObject({ attr: 'boring', bg: 'rgb(255, 255, 255)', color: 'oklch(0.14 0 0)' })
  expect(await dark.evaluate(node => ({
    attr: node.getAttribute('data-theme'),
    bg: getComputedStyle(node).backgroundColor,
    color: getComputedStyle(node).color,
  }))).toMatchObject({ attr: 'boring-dark', bg: 'oklch(0.235 0 0)', color: 'oklch(0.93 0 0)' })

  // A local light island must reset inherited foundation tokens as well as Boring tokens.
  await page.getByRole('button', { name: '切换到深色' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'boring-dark')
  expect(await light.evaluate(node => getComputedStyle(node).getPropertyValue('--sl-status-running-bg').trim())).toBe('#dbeafe')
  expect(await light.evaluate(node => getComputedStyle(node).backgroundColor)).toBe('rgb(255, 255, 255)')
  expect(await page.locator('article').evaluate(node => getComputedStyle(node).color)).toBe('oklch(0.93 0 0)')

  // The restricted host gets a 375px content mock-up, never a nested phone frame.
  await block.getByRole('button', { name: '手机宽度' }).click()
  await expect(previews).toHaveCount(2)
  expect((await previews.first().boundingBox())!.width).toBeLessThanOrEqual(375)
  await expect(block.getByText(/媒体查询仍跟随页面宽度/)).toBeVisible()
  await block.getByRole('radio', { name: 'Page' }).click()
  await expect(previews).toHaveCount(1)
  await expect(block.locator('iframe')).toHaveCount(0)

  // Source copying goes through Raft's capability instead of the forbidden web clipboard.
  await block.getByRole('button', { name: '显示代码' }).click()
  await block.getByRole('button', { name: '复制代码' }).click()
  await expect(block.getByText('已复制')).toBeVisible()
  expect(await page.evaluate(() => (window as any).__artifactCopy)).toContain(`import { Button } from '@swanlab/ui'`)
  expect(errors).toEqual([])
})

test('a warmed example does not flash skeletons when switching theme modes', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'porthole', { configurable: true, value: { use: async () => null } })
  })
  await page.goto('/')
  const block = page.locator('figure').first()
  await expect(block.getByText('resnet50-baseline')).toBeVisible()
  await block.evaluate(node => {
    const count = (added: Node) => added instanceof Element
      ? (added.matches('[data-slot="skeleton"]') ? 1 : 0) + added.querySelectorAll('[data-slot="skeleton"]').length
      : 0
    ;(window as any).__skeletonFlashes = 0
    ;(window as any).__skeletonObserver = new MutationObserver(mutations => {
      for (const mutation of mutations) for (const added of mutation.addedNodes) {
        (window as any).__skeletonFlashes += count(added)
      }
    })
    ;(window as any).__skeletonObserver.observe(node, { childList: true, subtree: true })
  })

  for (const mode of ['Light', 'Dark', 'Both', 'Page']) {
    await block.getByRole('radio', { name: mode }).click()
    await expect(block.getByRole('radio', { name: mode })).toBeChecked()
    await expect(block.getByText('resnet50-baseline').first()).toBeVisible()
  }
  expect(await page.evaluate(() => (window as any).__skeletonFlashes)).toBe(0)
  await page.evaluate(() => (window as any).__skeletonObserver.disconnect())
})

test('artifact phone previews size to their content instead of leaving a blank 560px canvas', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'porthole', { configurable: true, value: { use: async () => null } })
  })
  await page.setViewportSize({ width: 653, height: 844 })
  await page.goto('/')
  const block = page.locator('figure').first()
  await expect(block.getByText('resnet50-baseline')).toBeVisible()
  await block.getByRole('radio', { name: 'Both' }).click()
  await block.getByRole('button', { name: '手机宽度' }).click()
  const previews = block.locator('[data-example-preview]')
  await expect(previews).toHaveCount(2)
  await expect(previews.first().getByText('resnet50-baseline')).toBeVisible()
  await expect(previews.nth(1).getByText('resnet50-baseline')).toBeVisible()

  for (const preview of await previews.all()) {
    const { outer, content } = await preview.evaluate(node => ({
      outer: node.clientHeight,
      content: Math.max(...Array.from(node.children).map(child => (child as HTMLElement).offsetHeight)),
    }))
    expect(outer - content).toBeLessThan(24)
  }
})

test('theme modes keep the same example at the same canvas position', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'porthole', { configurable: true, value: { use: async () => null } })
  })
  await page.setViewportSize({ width: 653, height: 844 })
  await page.goto('/')
  const block = page.locator('figure').first()
  await expect(block.getByText('resnet50-baseline')).toBeVisible()
  let baseline: { x: number; y: number } | null = null

  for (const mode of ['Page', 'Light', 'Dark', 'Both']) {
    await block.getByRole('radio', { name: mode }).click()
    const text = block.getByText('resnet50-baseline').first()
    await expect(text).toBeVisible()
    const figureBox = (await block.boundingBox())!
    const textBox = (await text.boundingBox())!
    const point = { x: textBox.x - figureBox.x, y: textBox.y - figureBox.y }
    if (!baseline) baseline = point
    expect(point.x, `${mode} keeps horizontal padding`).toBeCloseTo(baseline.x, 0)
    expect(point.y, `${mode} keeps vertical padding`).toBeCloseTo(baseline.y, 0)
  }
})

test('checkpoint B StatusBadge and Section examples expose real states and interactions', async ({ page }) => {
  await page.goto('/#/components/status-badge')
  const badges = page.locator('figure').first()
  for (const name of ['运行中', '已完成', '已崩溃', '已停止', '已归档', '等待中', '已删除', '已失败']) {
    await expect(badges.getByRole('status', { name }).first()).toBeVisible()
  }
  await expect(page.locator('figure').nth(1).getByText('CUDA out of memory · batch size 256')).toBeVisible()

  await page.goto('/#/components/section')
  const section = page.locator('figure').first()
  await section.getByRole('button', { name: '添加指标' }).click()
  await expect(section.getByText('custom/metric-1')).toBeVisible()
  await section.getByRole('button', { name: '折叠' }).click()
  await expect(section.getByText('custom/metric-1')).toBeHidden()
  await section.getByRole('button', { name: '展开' }).click()
  await expect(section.getByText('custom/metric-1')).toBeVisible()

  // The real viewport media query collapses the declared three columns at 390px.
  await page.setViewportSize({ width: 390, height: 844 })
  const columns = await section.locator('[data-metric-card]').first().evaluate(node =>
    getComputedStyle(node.parentElement!).gridTemplateColumns.split(' ').length,
  )
  expect(columns).toBe(1)
  await expectNoOverflow(page)
})

/** Page x of a training step, read from the chart's own plot area. */
async function chartStepX(chart: Locator, step: number, min: number, max: number): Promise<number> {
  const [x1, x2] = await chart.locator('.recharts-cartesian-grid-horizontal line').first()
    .evaluate(line => [Number(line.getAttribute('x1')), Number(line.getAttribute('x2'))])
  const box = await chart.boundingBox()
  if (!box) throw new Error('Chart has no layout box')
  const x = box.x + x1 + ((step - min) / (max - min)) * (x2 - x1)
  return Math.min(Math.max(x, box.x + x1 + 0.5), box.x + x2 - 0.5)
}

test('the sync example compares exact steps and names a missing nearest step', async ({ page }) => {
  await page.goto('/#/charts/sync')
  const example = page.locator('figure').first()
  const charts = example.locator('.recharts-wrapper')
  await expect(charts).toHaveCount(2)
  const loss = charts.nth(0)
  const accuracy = charts.nth(1)
  await expect(loss.locator('.recharts-line-curve')).toBeVisible()
  await expect(accuracy.locator('.recharts-line-curve')).toBeVisible()
  await loss.scrollIntoViewIfNeeded()
  const box = (await loss.boundingBox())!
  const hoverLoss = async (step: number) => {
    await page.mouse.move(await chartStepX(loss, step, 0, 5), box.y + 60)
  }

  await hoverLoss(4)
  await expect(loss.locator('.recharts-tooltip-label')).toHaveText(/^4$/)
  await expect(loss.locator('.recharts-tooltip-item')).toHaveText(/train\/loss : 0\.36$/)
  await expect(accuracy.locator('.recharts-tooltip-label')).toHaveText(/^4$/)
  await expect(accuracy.locator('.recharts-tooltip-item')).toHaveText(/train\/accuracy : 0\.84$/)

  await hoverLoss(3)
  await expect(loss.locator('.recharts-tooltip-label')).toHaveText(/^3$/)
  await expect(accuracy.locator('.recharts-tooltip-label')).toHaveText(/^step 3 · 无数据点（最近 step 2）$/)
  await expect(accuracy.locator('.recharts-tooltip-item')).toHaveText(/train\/accuracy : 0\.72$/)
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

test('remaining feedback examples keep empty, loading and error states distinct', async ({ page }) => {
  await page.goto('/#/components/empty-state')
  await expect(page.getByText('暂无数据', { exact: true })).toBeVisible()
  await expect(page.getByText('没有匹配的结果', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '清除搜索' })).toBeVisible()

  await page.goto('/#/components/skeleton')
  await expect(page.locator('[aria-busy="true"][aria-label="正在加载实验详情"]')).toBeVisible()
  await page.goto('/#/components/spinner')
  await expect(page.getByRole('status', { name: '正在保存指标' })).toBeVisible()
  await expect(page.getByRole('status', { name: '正在同步实验' })).toBeVisible()

  await page.goto('/#/components/chart-panel')
  await expect(page.locator('[aria-live="polite"][aria-label="加载中"]')).toBeVisible()
  await expect(page.getByRole('alert').filter({ hasText: '请求超时，请检查网络后重试' })).toBeVisible()
})

test('raft tabs support keyboard navigation and overlay resizing snaps on mouseup', async ({ page }) => {
  await page.goto('/#/components/tabs')
  const legacy = page.locator('section').filter({ hasText: '@swanlab/ui（对照）' })
  const raft = page.locator('section').filter({ hasText: 'raft-ui（新代码）' })
  await legacy.getByRole('tab', { name: '图表' }).click()
  await expect(legacy.getByText('当前：图表')).toBeVisible()
  await raft.getByRole('tab', { name: '图表' }).click()
  await expect(raft.getByText('当前：图表')).toBeVisible()
  await raft.getByRole('tab', { name: '图表' }).press('ArrowRight')
  await raft.getByRole('tab', { name: '日志' }).press('Enter')
  await expect(raft.getByText('当前：日志')).toBeVisible()

  await page.goto('/#/components/resizable-overlay')
  // Two overlays live on this page since the no-drag example: drag the first one's handle.
  const handle = page.locator('figure').filter({ has: page.getByText('resizable-overlay/basic', { exact: true }) }).locator('[title="拖拽调整大小"]')
  await handle.scrollIntoViewIfNeeded()
  const box = (await handle.boundingBox())!
  await page.mouse.move(box.x + box.width - 4, box.y + box.height - 4)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width + 61, box.y + box.height + 41, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByText('380 × 260', { exact: true })).toBeVisible()
})

test('experiment patterns recover search, page, retry, detail tabs and narrow rows', async ({ page }) => {
  await page.goto('/#/patterns/experiment-list')
  await expect(page.getByText('exp-01-resnet')).toBeVisible()
  await page.getByRole('button', { name: '下一页' }).click()
  await expect(page.getByText('exp-11-vit')).toBeVisible()
  await page.getByRole('searchbox', { name: '搜索实验' }).fill('exp-12')
  await expect(page.getByText('exp-12-swin')).toBeVisible()
  await expect(page.getByText(/URL 状态投影：page=1 · search=exp-12/)).toBeVisible()
  await page.getByRole('searchbox', { name: '搜索实验' }).fill('nothing-here')
  await expect(page.getByText('没有匹配的实验')).toBeVisible()
  await page.getByRole('button', { name: '清除搜索' }).click()
  await expect(page.getByText('exp-01-resnet')).toBeVisible()
  await page.getByRole('button', { name: '模拟失败' }).click()
  const errorRegion = page.getByRole('alert')
  await expect(errorRegion.getByText('列表加载失败')).toBeVisible()
  await expect(errorRegion.getByRole('status')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '下一页' })).toBeDisabled()
  await errorRegion.getByRole('button', { name: '重试' }).click()
  await expect(page.getByText('exp-01-resnet')).toBeVisible()
  await expect(page.getByRole('button', { name: '下一页' })).toBeEnabled()

  await page.goto('/#/patterns/experiment-detail')
  await page.getByRole('tab', { name: '图表' }).click()
  await expect(page.locator('figure .recharts-wrapper')).toHaveCount(2)
  await expect(page.getByText(/\/experiments\/run-02\/chart/)).toBeVisible()

  await page.goto('/#/patterns/narrow')
  await page.setViewportSize({ width: 390, height: 844 })
  await expectNoOverflow(page)
  const first = page.locator('.showcase-narrow-row').first()
  const nameBox = (await first.locator('.showcase-narrow-name').boundingBox())!
  const createdBox = (await first.locator('.showcase-narrow-created').boundingBox())!
  expect(createdBox.y).toBeGreaterThan(nameBox.y)
})

test('the 296px tooltip example stays inside its chart at the right edge', async ({ page }) => {
  await page.goto('/#/charts/tooltip')
  const example = page.locator('figure').first()
  const chart = example.locator('.recharts-wrapper')
  await expect(chart.locator('.recharts-line-curve')).toBeVisible()
  await chart.scrollIntoViewIfNeeded()
  await expect.poll(async () => Math.round((await chart.boundingBox())?.width ?? 0)).toBe(278)
  const box = (await chart.boundingBox())!
  await page.mouse.move(await chartStepX(chart, 5, 0, 5), box.y + 60)
  await expect(chart.locator('.recharts-tooltip-label')).toHaveText(/^5$/)
  await page.waitForTimeout(150)
  const tooltipBox = (await chart.locator('.recharts-default-tooltip').boundingBox())!
  const chartBox = (await chart.boundingBox())!
  expect(tooltipBox.x).toBeGreaterThanOrEqual(chartBox.x)
  expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(chartBox.x + chartBox.width + 1)
})

test('LineChart exposes each run and last valid step/value through the Chromium accessibility tree', async ({ page }) => {
  await page.goto('/#/components/line-chart')
  const example = page.getByTestId('line-chart-a11y-summary')
  await expect(example).toBeVisible()
  const chart = example.locator('svg')
  await expect(chart).toBeVisible()
  // ariaSnapshot intentionally omits `description`; inspect Chromium's AX node directly.
  const session = await page.context().newCDPSession(page)
  const { root } = await session.send('DOM.getDocument', { depth: 0 })
  const { nodeId } = await session.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: '[data-testid="line-chart-a11y-summary"] svg',
  })
  const { node } = await session.send('DOM.describeNode', { nodeId })
  const { nodes } = await session.send('Accessibility.getPartialAXTree', {
    backendNodeId: node.backendNodeId,
    fetchRelatives: false,
  })
  await session.detach()
  const description = nodes.map(item => item.description?.value ?? '').join('\n')
  expect(description).toContain('resnet50-baseline · train/loss：最后有效 step 8，值 0')
  expect(description).toContain('vit-b16-distill · train/accuracy：最后有效 step 5，值 0.92')
  expect(description).toContain('scale-100 · train/loss：最后有效 step 3，值 100')
  expect(description).toContain('scale-120 · train/accuracy：最后有效 step 6，值 120')
  expect(description).toContain('empty-run · train/loss：无有效数据点')
})

test('Recharts shares the raw per-run summary through its actual accessibility layer', async ({ page }) => {
  await page.goto('/#/components/line-chart-recharts')
  const example = page.getByTestId('recharts-a11y-summary')
  await expect(example).toBeVisible()
  const chart = example.locator('svg[role="application"]')
  await expect(chart).toBeVisible()
  const session = await page.context().newCDPSession(page)
  const { root } = await session.send('DOM.getDocument', { depth: 0 })
  const { nodeId } = await session.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: '[data-testid="recharts-a11y-summary"] svg[role="application"]',
  })
  const { node } = await session.send('DOM.describeNode', { nodeId })
  const { nodes } = await session.send('Accessibility.getPartialAXTree', {
    backendNodeId: node.backendNodeId,
    fetchRelatives: false,
  })
  await session.detach()
  const description = nodes.map(item => item.description?.value ?? '').join('\n')
  expect(description).toContain('resnet50-baseline · train/loss：最后有效 step 8，值 0')
  expect(description).toContain('vit-b16-distill · train/accuracy：最后有效 step 5，值 0.92')
  expect(description).toContain('scale-100 · train/loss：最后有效 step 3，值 100')
  expect(description).toContain('scale-120 · train/accuracy：最后有效 step 6，值 120')
  expect(description).toContain('scale-500 · train/loss：最后有效 step 9，值 500')
  expect(description).toContain('empty-run · train/loss：无有效数据点')
  expect(description).toContain('invalid-run · train/accuracy：无有效数据点')
})

test('metric formatting preserves SVG and Recharts tick and tooltip magnitude', async ({ page }) => {
  await page.goto('/#/components/line-chart')
  const svg = page.getByTestId('metric-format-svg').locator('svg')
  await expect(svg).toBeVisible()
  expect(await svg.locator('text[x="-6"]').allTextContents()).toEqual(['100', '200', '300', '400', '500'])

  const chart = page.getByTestId('metric-format-recharts').locator('.recharts-wrapper')
  await expect(chart.locator('.recharts-line-curve')).toBeVisible()
  const tickLabels = chart.locator('.recharts-yAxis-tick-labels text')
  await expect(tickLabels.last()).toHaveText('500')
  const ticks = await tickLabels.allTextContents()
  expect(ticks).toEqual(expect.arrayContaining(['100', '500']))
  await chart.scrollIntoViewIfNeeded()
  const box = (await chart.boundingBox())!
  await page.mouse.move(await chartStepX(chart, 1, 0, 1), box.y + 60)
  await expect(chart.locator('.recharts-tooltip-item')).toHaveText(/500$/)
})

test.describe('reduced-motion preferences', () => {
  test.use({ reducedMotion: 'reduce' })

  test('Skeleton and every spinner stop animating without losing their status text', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/components/skeleton')
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
    await expect(page.locator('[aria-busy="true"][aria-label="正在加载实验详情"]')).toBeVisible()
    await expect(page.locator('figure span[aria-hidden="true"]').first()).toHaveCSS('animation-name', 'none')

    await page.goto('/#/components/spinner')
    await expect(page.getByRole('status', { name: '正在保存指标' })).toHaveCSS('animation-name', 'none')
    await expect(page.getByRole('status', { name: '正在加载图表' })).toHaveCSS('animation-name', 'none')
    await expect(page.getByRole('status', { name: '正在同步实验' })).toHaveCSS('animation-name', 'none')

    // The small spinners embedded in Button and ChartPanel follow the same preference.
    await page.goto('/#/components/button')
    const loadingButton = page.getByRole('button', { name: '正在保存' })
    await expect(loadingButton).toBeVisible()
    await expect(loadingButton.locator('span[aria-hidden="true"]')).toHaveCSS('animation-name', 'none')
    await page.goto('/#/components/chart-panel')
    await expect(page.locator('[aria-live="polite"][aria-label="加载中"] span[aria-hidden="true"]')).toHaveCSS('animation-name', 'none')
  })
})

/** WCAG contrast of two color strings, rasterized through canvas to handle oklch / color-mix. */
const CONTRAST = `(a, b) => {
  const lin = c => c.match(/[\\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  const lum = rgb => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
  const la = lum(lin(a)), lb = lum(lin(b))
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}`

test('a real raft-ui toast keeps its title and description readable in both modes (HUD foreground)', async ({ page }) => {
  for (const mode of ['light', 'dark'] as const) {
    await page.goto(`/index.html?embed=themes%2Ftoast&mode=${mode}&frame=island`)
    await page.getByRole('button', { name: '保存' }).click()
    const title = page.getByText('保存完成', { exact: true })
    await expect(title).toBeVisible()
    const measured = await page.evaluate(([contrastSource]) => {
      const contrast = new Function(`return (${contrastSource})`)() as (a: string, b: string) => number
      const toRgb = (color: string) => {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')!
        context.fillStyle = '#000'
        context.fillRect(0, 0, 1, 1)
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        return `rgb(${[...context.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(', ')})`
      }
      const leaf = (text: string) => [...document.querySelectorAll('body *')].find(node => node.childElementCount === 0 && node.textContent?.trim() === text) as HTMLElement
      const surfaceOf = (node: HTMLElement) => {
        let current: HTMLElement | null = node
        while (current) {
          const background = getComputedStyle(current).backgroundColor
          if (background && background !== 'rgba(0, 0, 0, 0)') return background
          current = current.parentElement
        }
        return null
      }
      const heading = leaf('保存完成')
      const description = leaf('train/loss 已保存到服务器。')
      const background = toRgb(surfaceOf(heading))
      return {
        theme: document.documentElement.getAttribute('data-theme'),
        title: contrast(toRgb(getComputedStyle(heading).color), background),
        description: contrast(toRgb(getComputedStyle(description).color), background),
      }
    }, [CONTRAST] as const)
    expect(measured.theme).toBe(mode === 'dark' ? 'boring-dark' : 'boring')
    expect(measured.title, `${mode} toast title`).toBeGreaterThanOrEqual(4.5)
    expect(measured.description, `${mode} toast description`).toBeGreaterThanOrEqual(4.5)
  }
})

// ── Chart axis labels ──────────────────────────────────────────────────────

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
/**
 * The site always loads the Boring layer after foundation.css, so the foundation-only host
 * (a product page that never loads theme-boring.css) cannot be reached by switching themes.
 * Re-declaring foundation.css after both shows it: same selectors, same specificity, later
 * in the cascade.
 */
const FOUNDATION_CSS = readFileSync(resolve(ROOT, 'design/tokens/foundation.css'), 'utf8')

const AXIS_CHARTS = [
  { renderer: 'SVG', route: '/components/line-chart', example: 'line-chart/two-series', chart: 'svg[aria-describedby]', ticks: 'text', surface: '--sl-surface-default' },
  // ChartPanel is what a metric card is made of; it draws on the raised surface.
  { renderer: 'SVG', route: '/components/line-chart', example: 'line-chart/in-panel', chart: 'svg[aria-describedby]', ticks: 'text', surface: '--sl-surface-raised' },
  { renderer: 'Recharts', route: '/components/line-chart-recharts', example: 'line-chart-recharts/interactive', chart: 'svg[role="application"]', ticks: 'text.recharts-cartesian-axis-tick-value', surface: '--sl-surface-default' },
] as const

/** One pixel of a CSS colour, rasterized by the browser itself so oklch and color-mix resolve. */
const RASTER = `(color, base) => {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  context.fillStyle = base
  context.fillRect(0, 0, 1, 1)
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  return [...context.getImageData(0, 0, 1, 1).data].join(',')
}`

/** Whether two CSS colour strings resolve to the same opaque pixel in this page. */
const sameColor = (page: Page, left: string, right: string) => page.evaluate(([a, b, rasterSource]) => {
  const raster = new Function(`return (${rasterSource})`)() as (color: string, base: string) => string
  return raster(a, '#000') === raster(b, '#000') && raster(a, '#fff') === raster(b, '#fff')
}, [left, right, RASTER] as const)

/** Once adopted, the foundation sheet outranks the Boring `:root` layer: Boring states first on every page. */
const HOST_STATES = [...CONTRAST_STATES].sort((a, b) => Number(b.modes.includes('boring')) - Number(a.modes.includes('boring')))

async function showHostTheme(page: Page, state: { name: string; modes: string[] }) {
  const dark = state.name.endsWith('-dark')
  const boring = state.modes.includes('boring')
  await page.evaluate(({ css, boring: isBoring, dark: isDark }) => {
    const root = document.documentElement
    const theme = isBoring ? (isDark ? 'boring-dark' : 'boring') : (isDark ? 'dark' : null)
    if (!isBoring) {
      const host = window as unknown as { foundationSheet?: CSSStyleSheet }
      if (!host.foundationSheet) {
        host.foundationSheet = new CSSStyleSheet()
        host.foundationSheet.replaceSync(css)
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, host.foundationSheet]
      }
    }
    const apply = (node: Element) => {
      if (theme === null) node.removeAttribute('data-theme')
      else node.setAttribute('data-theme', theme)
    }
    apply(root)
    document.querySelectorAll('[data-theme]').forEach(apply)
    root.classList.toggle('dark', isDark)
    root.classList.toggle('light', !isDark)
  }, { css: FOUNDATION_CSS, boring, dark })
  // Colours transition; read them only once every transition has finished, and only once the
  // theme layer really in effect is the requested one (tokens whose Boring and foundation
  // values differ read as tokens.json says they must).
  await expect.poll(() => page.evaluate(() => document.getAnimations()
    .filter(animation => 'transitionProperty' in animation && animation.playState === 'running').length)).toBe(0)
  for (const name of ['--sl-surface-raised', '--sl-text-default']) {
    const actual = (await page.evaluate(variable => getComputedStyle(document.documentElement).getPropertyValue(variable), name)).trim()
    expect(await sameColor(page, actual, tokenValue(name, state.modes)), `${state.name}: ${name} comes from the ${boring ? 'Boring' : 'foundation'} layer`).toBe(true)
  }
}

test('LineChart axis labels use the chart label token and keep 4.5:1 on their surface in every host theme', async ({ page }) => {
  const fillByTheme: Record<string, Record<string, string>> = {}
  for (const route of [...new Set(AXIS_CHARTS.map(chart => chart.route))]) {
    await page.goto(`/#${route}`)
    for (const state of HOST_STATES) {
      await showHostTheme(page, state)
      for (const chart of AXIS_CHARTS.filter(item => item.route === route)) {
        const element = page.locator('figure').filter({ has: page.getByText(chart.example, { exact: true }) }).locator(chart.chart)
        await expect(element.locator(chart.ticks).first()).toBeVisible()
        const measured = await element.evaluate((node, [ticks, surface, contrastSource, rasterSource]) => {
          const contrast = new Function(`return (${contrastSource})`)() as (a: string, b: string) => number
          const raster = new Function(`return (${rasterSource})`)() as (color: string, base: string) => string
          const root = getComputedStyle(document.documentElement)
          const token = root.getPropertyValue('--sl-chart-axis-label').trim()
          const surfaceToken = root.getPropertyValue(surface).trim()
          const rows = [...node.querySelectorAll(ticks)].map(tick => {
            const fill = getComputedStyle(tick).fill
            let current: Element | null = tick
            let background = 'rgb(255, 255, 255)'
            while (current) {
              const candidate = getComputedStyle(current).backgroundColor
              if (candidate && candidate !== 'rgba(0, 0, 0, 0)') { background = candidate; break }
              current = current.parentElement
            }
            return {
              fill,
              background,
              ratio: contrast(raster(fill, '#000'), raster(background, '#000')),
            }
          })
          const solid = (color: string) => raster(color, '#000') === raster(color, '#fff')
          return {
            count: rows.length,
            minRatio: Math.min(...rows.map(row => row.ratio)),
            fill: raster(rows[0].fill, '#000'),
            fillIsToken: raster(rows[0].fill, '#000') === raster(token, '#000'),
            background: raster(rows[0].background, '#000'),
            backgroundIsSurface: raster(rows[0].background, '#000') === raster(surfaceToken, '#000'),
            oneFill: new Set(rows.map(row => row.fill)).size === 1,
            oneBackground: new Set(rows.map(row => row.background)).size === 1,
            // A translucent layer would need compositing; a chart surface is opaque.
            solid: rows.every(row => solid(row.fill) && solid(row.background)),
          }
        }, [chart.ticks, chart.surface, CONTRAST, RASTER] as const)
        const label = `${state.name} · ${chart.renderer} ${chart.example}`
        console.log(JSON.stringify({ theme: state.name, renderer: chart.renderer, example: chart.example, ticks: measured.count, ratio: Number(measured.minRatio.toFixed(2)), fill: measured.fill, background: measured.background }))
        expect(measured.count, `${label}: tick count`).toBeGreaterThan(1)
        expect(measured.minRatio, `${label}: lowest tick contrast`).toBeGreaterThanOrEqual(4.5)
        expect(measured.fillIsToken, `${label}: tick colour is --sl-chart-axis-label`).toBe(true)
        expect(measured.backgroundIsSurface, `${label}: drawn on ${chart.surface}`).toBe(true)
        expect(measured.oneFill, `${label}: every tick shares one colour`).toBe(true)
        expect(measured.oneBackground, `${label}: every tick sits on one surface`).toBe(true)
        expect(measured.solid, `${label}: opaque CSS colours`).toBe(true)
        fillByTheme[state.name] ??= {}
        fillByTheme[state.name][chart.renderer] = measured.fill
      }
    }
  }
  // The same value in both renderers: switching `renderer` does not restyle the axis.
  for (const [theme, fills] of Object.entries(fillByTheme)) {
    expect(fills.Recharts, `${theme}: SVG and Recharts tick colour`).toBe(fills.SVG)
  }
})

// ── ChartPanel state text ──────────────────────────────────────────────────

/** Colour, real surface and WCAG contrast of one text node; tokens compared as the browser rasterizes them. */
async function textOnSurface(text: Locator, colorToken: string, surfaceToken: string) {
  return text.evaluate((node, [color, surface, contrastSource, rasterSource]) => {
    const contrast = new Function(`return (${contrastSource})`)() as (a: string, b: string) => number
    const raster = new Function(`return (${rasterSource})`)() as (c: string, base: string) => string
    const root = getComputedStyle(document.documentElement)
    let current: Element | null = node
    let background = 'rgb(255, 255, 255)'
    while (current) {
      const candidate = getComputedStyle(current).backgroundColor
      if (candidate && candidate !== 'rgba(0, 0, 0, 0)') { background = candidate; break }
      current = current.parentElement
    }
    const foreground = getComputedStyle(node).color
    const solid = (c: string) => raster(c, '#000') === raster(c, '#fff')
    return {
      ratio: contrast(raster(foreground, '#000'), raster(background, '#000')),
      colorIsToken: raster(foreground, '#000') === raster(root.getPropertyValue(color).trim(), '#000'),
      backgroundIsSurface: raster(background, '#000') === raster(root.getPropertyValue(surface).trim(), '#000'),
      solid: solid(foreground) && solid(background),
    }
  }, [colorToken, surfaceToken, CONTRAST, RASTER] as const)
}

test('ChartPanel keeps its empty and error text at 4.5:1 on the panel in every host theme, with loading, error and empty staying distinct', async ({ page }) => {
  await page.goto('/#/components/chart-panel')
  const example = page.locator('figure').filter({ has: page.getByText('chart-panel/states', { exact: true }) })
  const panel = (title: string) => example.locator(`section[aria-label="${title}"]`)
  const loading = panel('train/loss · 加载中')
  const failed = panel('train/loss · 请求失败')
  const empty = panel('train/loss · 暂无数据')
  const noData = empty.getByText('暂无数据', { exact: true })
  const errorText = failed.getByRole('alert').locator('p')

  for (const state of HOST_STATES) {
    await showHostTheme(page, state)
    // Each branch still shows its own content and only its own.
    await expect(loading.locator('[aria-label="加载中"]')).toBeVisible()
    await expect(loading.locator('svg[aria-describedby]')).toHaveCount(1)
    await expect(loading.getByText('暂无数据')).toHaveCount(0)
    await expect(errorText).toHaveText('请求超时，请检查网络后重试')
    await expect(failed.getByText('暂无数据')).toHaveCount(0)
    await expect(failed.locator('[aria-label="加载中"]')).toHaveCount(0)
    await expect(noData).toBeVisible()
    await expect(empty.getByRole('alert')).toHaveCount(0)
    await expect(empty.locator('[aria-label="加载中"]')).toHaveCount(0)
    await expect(empty.locator('svg')).toHaveCount(0)

    const emptyText = await textOnSurface(noData, '--sl-text-muted', '--sl-surface-raised')
    const failureText = await textOnSurface(errorText, '--sl-status-crashed-text', '--sl-surface-raised')
    console.log(JSON.stringify({ theme: state.name, empty: Number(emptyText.ratio.toFixed(2)), error: Number(failureText.ratio.toFixed(2)) }))
    for (const [name, measured] of [['暂无数据', emptyText], ['error text', failureText]] as const) {
      expect(measured.solid, `${state.name} ${name}: opaque CSS colours`).toBe(true)
      expect(measured.ratio, `${state.name} ${name}: contrast on the panel`).toBeGreaterThanOrEqual(4.5)
      expect(measured.colorIsToken, `${state.name} ${name}: colour is its token`).toBe(true)
      expect(measured.backgroundIsSurface, `${state.name} ${name}: drawn on the raised panel`).toBe(true)
    }
  }
})


// ── ResizableOverlay without dragging ──────────────────────────────────────

test('ResizableOverlay resizes without dragging: keyboard and click commit through the drag rule, cancel keeps the size, focus returns', async ({ page }) => {
  await page.goto('/#/components/resizable-overlay')
  const example = page.locator('figure').filter({ has: page.getByText('resizable-overlay/keyboard', { exact: true }) })
  const opener = example.getByRole('button', { name: '设置尺寸…' })
  const dialog = page.getByRole('dialog', { name: '设置卡片尺寸' })
  const width = dialog.getByLabel('宽度')
  const height = dialog.getByLabel('高度')
  const status = example.getByText(/^当前 \d+ × \d+$/)
  const card = example.locator('[title="拖拽调整大小"]').locator('..')
  await expect(status).toHaveText('当前 320 × 220')
  await expect(opener).toHaveAttribute('aria-haspopup', 'dialog')

  // Keyboard only: Enter on the visible button opens the dialog with focus in the first field.
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await expect(width).toBeFocused()
  await width.fill('')
  await page.keyboard.type('337')
  await page.keyboard.press('Tab')
  await expect(height).toBeFocused()
  await page.keyboard.type('251')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  // Off-grid values take the drag's own rule: 337 snaps to 340, 251 to 260.
  await expect(status).toHaveText('当前 340 × 260')
  await expect(card).toHaveCSS('width', '340px')
  await expect(card).toHaveCSS('height', '260px')
  await expect(opener).toBeFocused()

  // Cancel keeps the size: Escape discards the edit and returns focus as well.
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await width.fill('')
  await page.keyboard.type('460')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(status).toHaveText('当前 340 × 260')
  await expect(opener).toBeFocused()

  // Arrow keys step by the grid.
  await page.keyboard.press('Enter')
  await expect(width).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(width).toHaveValue('360')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(status).toHaveText('当前 360 × 260')

  // Mouse: a click opens the same dialog; an empty field cannot be applied; a huge value clamps.
  await opener.click()
  await expect(dialog).toBeVisible()
  await width.fill('')
  await expect(dialog.getByRole('button', { name: '应用' })).toBeDisabled()
  await expect(width).toHaveAttribute('aria-invalid', 'true')
  await dialog.getByRole('button', { name: '取消' }).click()
  await expect(dialog).toBeHidden()
  await expect(status).toHaveText('当前 360 × 260')
  await opener.click()
  await width.fill('9999')
  await dialog.getByRole('button', { name: '应用' }).click()
  await expect(dialog).toBeHidden()
  await expect(status).toHaveText('当前 520 × 260')
  await expect(opener).toBeFocused()

  // The entry is not a hover-only affordance: it is visible on a phone, where the dialog fits.
  await page.setViewportSize({ width: 390, height: 844 })
  await opener.scrollIntoViewIfNeeded()
  await expect(opener).toBeVisible()
  await opener.click()
  await expect(dialog).toBeVisible()
  const box = (await dialog.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(390)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('a ResizableOverlay drawn narrower than its saved size starts every drag from the visible edge', async ({ page }) => {
  await page.goto('/#/components/resizable-overlay')
  const example = page.locator('figure').filter({ has: page.getByText('resizable-overlay/constrained', { exact: true }) })
  const handle = example.locator('[title="拖拽调整大小"]')
  const root = handle.locator('..')
  const status = example.getByText(/^槽位 342px · 保存 \d+ × \d+$/)
  await expect(status).toHaveText('槽位 342px · 保存 504 × 320')
  // Saved 504, drawn 342: the slot caps the layout, not the value.
  expect((await root.boundingBox())!.width).toBe(342)

  const drag = async (dx: number) => {
    await handle.scrollIntoViewIfNeeded()
    const box = (await handle.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y, { steps: 4 })
    await page.mouse.up()
  }
  // From this state (saved 504, drawn 342): drag right without releasing, press again on the
  // visible handle and release where pressed. The click commits the saved 504 once, not the
  // visible 342 snapped to 344.
  await handle.scrollIntoViewIfNeeded()
  const pressed = (await handle.boundingBox())!
  const px = pressed.x + pressed.width / 2
  const py = pressed.y + pressed.height / 2
  await page.mouse.move(px, py)
  await page.mouse.down()
  await page.mouse.move(px + 24, py, { steps: 2 })
  expect(await root.evaluate(node => (node as HTMLElement).style.width)).toBe('368px')
  await page.mouse.move(px, py)
  await page.mouse.down()
  expect(await root.evaluate(node => (node as HTMLElement).style.width)).toBe('504px')
  await page.mouse.up()
  await expect(status).toHaveText('槽位 342px · 保存 504 × 320')

  await drag(24)
  await expect(status).toHaveText('槽位 342px · 保存 368 × 320')
  // Still wider than the slot, so the edge the user sees has not moved.
  expect((await root.boundingBox())!.width).toBe(342)
  await drag(-16)
  await expect(status).toHaveText('槽位 342px · 保存 328 × 320')
  expect((await root.boundingBox())!.width).toBe(328)

  // A new press during a preview still revokes it, from the visible edge too: the card returns
  // to the saved 328 and a release in place keeps it there.
  await handle.scrollIntoViewIfNeeded()
  const box = (await handle.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 40, y, { steps: 2 })
  expect(await root.evaluate(node => (node as HTMLElement).style.width)).toBe('368px')
  expect((await root.boundingBox())!.width).toBe(342)
  await page.mouse.move(x, y)
  await page.mouse.down()
  expect(await root.evaluate(node => (node as HTMLElement).style.width)).toBe('328px')
  await page.mouse.up()
  await expect(status).toHaveText('槽位 342px · 保存 328 × 320')
})

test('SVG charts share numeric previews, preserve exact zero, and confirm only on activation', async ({ page }) => {
  await page.goto('/#/components/line-chart')
  const example = page.getByTestId('line-chart-shared-step')
  const loss = example.getByRole('application', { name: /折线图 loss/ })
  const accuracy = example.getByRole('application', { name: /折线图 accuracy/ })
  const lossArea = loss.locator('[data-slot="line-chart-hit-area"]')
  const fixedLoss = loss.locator('[data-step-marker="selected"]')
  const fixedAccuracy = accuracy.locator('[data-step-marker="selected"]')
  const status = example.getByRole('status')

  await lossArea.scrollIntoViewIfNeeded()
  const box = (await lossArea.boundingBox())!
  const x = box.x + box.width * 0.4
  const y = box.y + box.height / 2
  const rawPath = await loss.locator('path').getAttribute('d')
  await page.mouse.move(x, y)
  await expect(accuracy.locator('[data-step-marker="preview"]')).toHaveAttribute('data-step', '4')
  await expect(fixedLoss).toHaveCount(0)
  await expect(status).toBeEmpty()

  await page.mouse.click(x, y)
  await expect(fixedLoss).toHaveAttribute('data-step', '4')
  await expect(fixedAccuracy).toHaveAttribute('data-step', '4')
  await expect(fixedLoss.locator('circle')).toHaveCount(1)
  await expect(fixedAccuracy.locator('circle')).toHaveCount(0)
  expect(await fixedLoss.locator('line').getAttribute('x1')).toBe(await fixedAccuracy.locator('line').getAttribute('x1'))
  expect(await loss.locator('path').getAttribute('d')).toBe(rawPath)
  const [zeroY] = await fixedLoss.locator('circle').evaluateAll(nodes => nodes.map(node => Number(node.getAttribute('cy'))))
  expect(rawPath).toContain(`${Number(await fixedLoss.locator('circle').getAttribute('cx')).toFixed(2)},${zeroY.toFixed(2)}`)
  await expect(status).toHaveText('step 4，loss 0，accuracy 此步暂无数值')

  await accuracy.focus()
  await accuracy.press('ArrowRight')
  await expect(loss.locator('[data-step-marker="preview"]')).toHaveAttribute('data-step', '5')
  await expect(status).toHaveText('step 4，loss 0，accuracy 此步暂无数值')
  await accuracy.press('Escape')
  await expect(loss.locator('[data-step-marker="preview"]')).toHaveCount(0)
  await accuracy.press('ArrowRight')
  await accuracy.press('ArrowRight')
  await accuracy.press('Enter')
  await expect(fixedLoss).toHaveAttribute('data-step', '6')
  await expect(fixedAccuracy.locator('circle')).toHaveCount(1)
  await expect(status).toHaveText('step 6，loss 0.4，accuracy 0.64')
})

test('a stationary fractional mouse click confirms the step previewed at a boundary', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/components/line-chart')
  const example = page.getByTestId('line-chart-shared-step')
  const loss = example.getByRole('application', { name: /折线图 loss/ })
  const area = loss.locator('[data-slot="line-chart-hit-area"]')
  await area.scrollIntoViewIfNeeded()
  const box = (await area.boundingBox())!
  // Just across the boundary between steps 3 and 4. Truncating x crosses back over it.
  const boundary = box.x + box.width * 0.35
  const x = boundary + 0.4
  expect(Math.floor(x)).toBeLessThan(boundary)
  await page.mouse.move(x, box.y + box.height / 2)
  const preview = example.locator('[data-step-marker="preview"]')
  await expect(preview).toHaveCount(2)
  await expect(preview.first()).toHaveAttribute('data-step', '4')
  await expect(preview.last()).toHaveAttribute('data-step', '4')

  await page.mouse.down()
  await expect(example.getByRole('status')).toBeEmpty()
  await page.mouse.up()
  await expect(example.getByRole('status')).toHaveText('step 4，loss 0，accuracy 此步暂无数值')
  await expect(preview).toHaveCount(0)
})

test.describe('SVG training-step selection on a touch viewport', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('ignores a cancelled touch and a scroll, then retains the first tap on a shared step', async ({ page }) => {
    await page.goto('/#/components/line-chart')
    const example = page.getByTestId('line-chart-shared-step')
    const loss = example.getByRole('application', { name: /折线图 loss/ })
    const accuracy = example.getByRole('application', { name: /折线图 accuracy/ })
    const lossArea = loss.locator('[data-slot="line-chart-hit-area"]')
    await lossArea.scrollIntoViewIfNeeded()
    const session = await page.context().newCDPSession(page)
    const initial = (await lossArea.boundingBox())!
    const start = { x: initial.x + initial.width * 0.2, y: initial.y + initial.height / 2 }
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await expect(example.getByRole('status')).toBeEmpty()

    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
    for (const distance of [45, 95, 135]) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...start, y: start.y - distance }] })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => (await lossArea.boundingBox())!.y).toBeLessThan(initial.y - 10)
    await expect(example.getByRole('status')).toBeEmpty()

    await lossArea.scrollIntoViewIfNeeded()
    const box = (await lossArea.boundingBox())!
    const tap = { x: box.x + box.width * 0.35 + 0.4, y: box.y + box.height / 2 }
    await expect(example.locator('[data-step-marker="preview"]')).toHaveCount(0)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tap] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await session.detach()
    await expect(example.getByRole('status')).toHaveText('step 4，loss 0，accuracy 此步暂无数值')
    await accuracy.scrollIntoViewIfNeeded()
    await expect(accuracy.locator('[data-step-marker="selected"]')).toHaveAttribute('data-step', '4')
    await expect(example.locator('[data-step-marker="preview"]')).toHaveCount(0)
    await expectNoOverflow(page)
  })
})
