import { defineConfig } from '@playwright/test'

/**
 * Full-route, exact-pixel showcase goldens. Run the same pinned Linux/amd64 image locally
 * and in CI with scripts/showcase-visual-docker.sh; CI only compares, never updates baselines.
 */
export default defineConfig({
  testDir: './tests/browser',
  testMatch: 'showcase.visual.spec.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  snapshotPathTemplate: 'design/showcase-goldens/{arg}{ext}',
  updateSnapshots: 'none',
  expect: { timeout: 15_000 },
  use: {
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    // Use software Skia and an explicit colour profile so SVG/icon rasterization does not
    // depend on GPU cache state between otherwise identical runs.
    launchOptions: {
      args: [
        '--disable-gpu', '--force-color-profile=srgb',
        // Normalize CPU-specific Skia paths without enabling BeginFrame control.
        '--disable-skia-runtime-opts',
        // Normalize text rasterization too: no LCD subpixels or font-position hinting.
        '--disable-lcd-text', '--disable-font-subpixel-positioning', '--font-render-hinting=none',
      ],
    },
    baseURL: 'http://127.0.0.1:4174/swanlab-design/',
  },
  webServer: [{
    // A visual run must never accidentally use a stale dist from another branch.
    command: 'pnpm -r build && node apps/showcase/scripts/preview-after-build.mjs',
    url: 'http://127.0.0.1:4174/swanlab-design/',
    reuseExistingServer: false,
    timeout: 120_000,
  }],
})
