import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    // apps/docs: the component gallery that carries the CI fixtures.
    { name: 'gallery', testIgnore: /showcase(?:\.visual)?\.spec/, use: { baseURL: 'http://127.0.0.1:4173/swanlab-design/' } },
    // apps/showcase: the design system site.
    { name: 'showcase', testMatch: /showcase\.spec/, use: { baseURL: 'http://127.0.0.1:4174/swanlab-design/' } },
  ],
  webServer: [
    {
      command: 'pnpm -r build && pnpm --filter @swanlab/docs exec vite preview --host 127.0.0.1 --port 4173',
      url: 'http://127.0.0.1:4173/swanlab-design/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'node apps/showcase/scripts/preview-after-build.mjs',
      url: 'http://127.0.0.1:4174/swanlab-design/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
})
