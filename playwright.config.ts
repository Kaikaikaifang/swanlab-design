import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/swanlab-design/',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: 'pnpm -r build && pnpm --filter @swanlab/docs exec vite preview --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173/swanlab-design/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
