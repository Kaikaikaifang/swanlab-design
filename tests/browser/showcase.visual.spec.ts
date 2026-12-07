import { expect, test, type Locator, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { accuracy1500, loss1500 } from '../../apps/showcase/src/examples/fixtures'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const SHOWCASE = resolve(ROOT, 'design/showcase')
const SECTIONS = ['principles', 'foundations', 'components', 'charts', 'patterns', 'cross-platform', 'about']
const SECTION_INDEXES = new Set(['components', 'patterns', 'cross-platform', 'about'])

/** The same route set pages.ts renders, including section indexes and external about pages. */
function routeManifest(): string[] {
  const routes = ['/']
  for (const section of SECTIONS) {
    const files = readdirSync(resolve(SHOWCASE, section)).sort()
    if (SECTION_INDEXES.has(section) && files.includes('README.md')) routes.push(`/${section}`)
    for (const file of files) {
      if (!file.endsWith('.md') || file === 'README.md' || file === 'changelog.md') continue
      routes.push(`/${section}/${file.replace(/\.md$/, '')}`)
    }
  }
  routes.push('/about/testing')
  for (const file of readdirSync(resolve(ROOT, 'design/decisions')).sort()) {
    if (file.endsWith('.md')) routes.push(`/about/${file.replace(/\.md$/, '')}`)
  }
  return [...new Set(routes)]
}

// Grow in small reviewed groups from the stable core. Full manifest expansion is opt-in;
// missing baselines still fail, never auto-update.
const routes = process.env.SHOWCASE_VISUAL_ALL
  ? routeManifest()
  : [
    '/', '/charts/sync', '/components/status-badge', '/components/section', '/components/empty-state',
    '/components/line-chart', '/components/line-chart-recharts',
  ]
const PHONE = { width: 390, height: 844 } as const
const targets = [
  { kind: 'desktop', mode: 'light', width: 1280, height: 900 },
  { kind: 'desktop', mode: 'dark', width: 1280, height: 900 },
  { kind: 'phone', mode: 'light', ...PHONE },
  { kind: 'phone', mode: 'dark', ...PHONE },
] as const

async function setTheme(page: Page, mode: 'light' | 'dark') {
  const root = page.locator('html')
  const expected = mode === 'dark' ? 'boring-dark' : 'boring'
  if (await root.getAttribute('data-theme') !== expected) {
    await page.getByRole('button', { name: mode === 'dark' ? '切换到深色' : '切换到浅色' }).click()
  }
  await expect(root).toHaveAttribute('data-theme', expected)
  await expect(root).toHaveClass(mode === 'dark' ? /\bdark\b/ : /\blight\b/)
}

async function settle(page: Page, route: string) {
  await expect(page.locator('h1').first()).toBeVisible()
  await expect(page.getByText('Missing example')).toHaveCount(0)
  await page.evaluate(async () => { await document.fonts.ready })
  // Dynamic imports can be slower than two consecutive screenshots on a cold CI cache.
  // Wait for the actual content, not for a screenshot of the loading fallback.
  await expect(page.locator('figure [data-slot="skeleton"]')).toHaveCount(0)
  await expect(page.getByText('加载图表…', { exact: true })).toHaveCount(0)
  // Let any running CSS transition finish naturally before capture. Infinite CSS
  // animations are excluded; Playwright disables those during the screenshot itself.
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation =>
    'transitionProperty' in animation && animation.playState === 'running',
  ).length)).toBe(0)
  if (route === '/patterns/experiment-list') {
    await expect(page.getByText('exp-01-resnet')).toBeVisible()
    await expect(page.locator('section[aria-busy="true"]')).toHaveCount(0)
  }
  // Default goldens are neutral: no pointer hover or keyboard focus left by the theme switch.
  await page.mouse.move(0, 0)
  await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
  // Hash navigation and responsive charts can settle after route load. toHaveScreenshot
  // itself takes repeated captures until stable; no arbitrary timeout is used here.
}

for (const route of routes) {
  test(`${route} · exact desktop/phone light/dark`, async ({ page }) => {
    const id = route === '/' ? 'home' : route.slice(1).replaceAll('/', '--')
    await page.goto(`/#${route}`)
    await settle(page, route)
    for (const target of targets) {
      await page.setViewportSize({ width: target.width, height: target.height })
      await page.evaluate(() => window.scrollTo(0, 0))
      await setTheme(page, target.mode)
      await settle(page, route)
      await expect(page).toHaveScreenshot(`${id}-${target.kind}-${target.mode}.png`, {
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
        // Theme changes use transitions; remove the intermediate state instead of
        // relying on sleep or accepting one-channel border differences.
        style: '*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } svg.lucide, svg.lucide * { shape-rendering: crispEdges !important; }',
        scale: 'css',
        threshold: 0,
        maxDiffPixels: 0,
      })
    }
  })
}

// ── Complete chart element at phone width ──────────────────────────────────

type ChartGolden = {
  id: string
  route: string
  /** The example block's own id, which its caption shows. */
  example: string
  chart: (figure: Locator) => Locator
  ticks: (chart: Locator) => Locator
  /** X-axis labels the renderer derives from the raw step domain at the phone plot width. */
  expectedTicks: string[]
}

// A phone page golden is exactly one viewport tall: the document does not grow and the
// article scrolls inside it, so a full-page capture stops inside the plot and never shows
// the x-axis. These goldens capture the SVG that carries the curve and the axis, so "the
// curve renders" and "the steps are readable" are two separately checked facts.
const CHARTS: ChartGolden[] = [
  {
    id: 'components--line-chart',
    route: '/components/line-chart',
    example: 'line-chart/two-series',
    chart: figure => figure.getByRole('img', { name: '折线图', exact: true }),
    ticks: chart => chart.locator('text[text-anchor="middle"]'),
    // Nice ticks over the raw 0..1499 steps for the 252px plot (308 - 44 - 12): every 500.
    // The raw last step 1499 has no label here; Recharts below adds it.
    expectedTicks: ['0', '500', '1000'],
  },
  {
    id: 'components--line-chart-recharts',
    route: '/components/line-chart-recharts',
    example: 'line-chart-recharts/interactive',
    chart: figure => figure.getByRole('application', { name: '折线图', exact: true }),
    ticks: chart => chart.locator('.recharts-xAxis-tick-labels text'),
    // Recharts' number axis over dataMin..dataMax: every 400, then the raw last step.
    expectedTicks: ['0', '400', '800', '1200', '1499'],
  },
]

for (const chart of CHARTS) {
  test(`${chart.route} · phone chart element carries its x-axis and step labels`, async ({ page }) => {
    // The label lists above are what the renderers derive from this raw data. A changed
    // fixture must re-derive them, not keep an unrelated golden green.
    const first = (points: { step: number }[]) => points[0].step
    const last = (points: { step: number }[]) => points[points.length - 1].step
    expect([first(loss1500), last(loss1500), first(accuracy1500), last(accuracy1500)]).toEqual([0, 1499, 0, 1499])

    await page.setViewportSize(PHONE)
    await page.goto(`/#${chart.route}`)
    await settle(page, chart.route)
    const figure = page.locator('figure').filter({ has: page.getByText(chart.example, { exact: true }) })
    const element = chart.chart(figure)
    await expect(element).toBeVisible()
    const ticks = chart.ticks(element)
    // The golden and the sensitivity check below share these options. No capture stylesheet:
    // the chart holds no transition or animation once `settle` returns, and toHaveScreenshot
    // only takes a stylesheet as `stylePath`, so an inline `style` would not reach it.
    const capture = () => element.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' })

    for (const mode of ['light', 'dark'] as const) {
      await setTheme(page, mode)
      await settle(page, chart.route)
      await element.scrollIntoViewIfNeeded()
      // No pointer over the chart: Recharts would otherwise put its tooltip in the golden.
      await page.mouse.move(0, 0)
      await expect(ticks).toHaveText(chart.expectedTicks)

      // Every label sits inside the captured element and the whole element is on screen.
      // A label outside it is an axis the reader cannot see, whatever the DOM claims.
      const box = (await element.boundingBox())!
      const labels = await ticks.evaluateAll(nodes => nodes.map(node => {
        const { x, y, right, bottom } = node.getBoundingClientRect()
        return { text: node.textContent, x, y, right, bottom }
      }))
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width)
      expect(box.y + box.height).toBeLessThanOrEqual(PHONE.height)
      for (const label of labels) {
        expect(label.x, `${label.text} left edge`).toBeGreaterThanOrEqual(box.x)
        expect(label.right, `${label.text} right edge`).toBeLessThanOrEqual(box.x + box.width)
        expect(label.y, `${label.text} top edge`).toBeGreaterThanOrEqual(box.y)
        expect(label.bottom, `${label.text} bottom edge`).toBeLessThanOrEqual(box.y + box.height)
      }
      console.log(JSON.stringify({ golden: `${chart.id}-chart-phone-${mode}`, element: box, labels }))

      const name = `${chart.id}-chart-phone-${mode}.png`
      await expect(element).toHaveScreenshot(name, { animations: 'disabled', caret: 'hide', scale: 'css', threshold: 0, maxDiffPixels: 0 })

      // The golden carries the step labels, not only the curve. The same element captured
      // with the same options is the golden's own image; hiding the labels must change it,
      // and restoring them must reproduce it exactly.
      const shown = await capture()
      expect(shown.equals(readFileSync(resolve(ROOT, 'design/showcase-goldens', name))), 'capture equals the golden').toBe(true)
      await ticks.evaluateAll(nodes => nodes.forEach(node => { (node as SVGElement).style.visibility = 'hidden' }))
      const hidden = await capture()
      await ticks.evaluateAll(nodes => nodes.forEach(node => { (node as SVGElement).style.removeProperty('visibility') }))
      expect(hidden.equals(shown), 'hiding the step labels changes the capture').toBe(false)
      expect((await capture()).equals(shown), 'restored labels reproduce the capture').toBe(true)
    }
  })
}
