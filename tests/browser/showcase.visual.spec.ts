import { expect, test, type Page } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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
const targets = [
  { kind: 'desktop', mode: 'light', width: 1280, height: 900 },
  { kind: 'desktop', mode: 'dark', width: 1280, height: 900 },
  { kind: 'phone', mode: 'light', width: 390, height: 844 },
  { kind: 'phone', mode: 'dark', width: 390, height: 844 },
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
