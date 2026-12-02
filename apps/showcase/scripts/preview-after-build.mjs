/**
 * `vite preview` for the showcase once its dist is fresh. Playwright brings the web
 * servers up one after another: the docs server's command (`pnpm -r build`) also builds
 * this app, so by the time this runs the build has either just finished or is stale
 * from an earlier session — which must not be served. Ten minutes is far longer than the
 * build takes and far shorter than a stale checkout lingers.
 */
import { spawn } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const MAX_AGE_MS = 10 * 60 * 1000
const dist = fileURLToPath(new URL('../dist/index.html', import.meta.url))
const started = Date.now()
while (!(existsSync(dist) && Date.now() - statSync(dist).mtimeMs < MAX_AGE_MS)) {
  if (Date.now() - started > 120_000) {
    console.error(`No fresh build at ${dist}; run pnpm -r build first.`)
    process.exit(1)
  }
  await new Promise(resolve => setTimeout(resolve, 500))
}
spawn('pnpm', ['exec', 'vite', 'preview', '--host', '127.0.0.1', '--port', '4174'], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  stdio: 'inherit',
})
