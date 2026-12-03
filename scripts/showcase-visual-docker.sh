#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMAGE="mcr.microsoft.com/playwright:v1.65.1-noble"
if [[ "${1:-}" == "--" ]]; then shift; fi

# Keep Linux dependencies out of a macOS host's node_modules while sharing source,
# baselines and test-results. These named volumes are disposable dependency caches.
exec docker run --rm --platform linux/amd64 \
  -v "$ROOT":/work \
  -w /work \
  -v swanlab-design-visual-amd64-root:/work/node_modules \
  -v swanlab-design-visual-amd64-store:/root/.cache/pnpm-store \
  -v swanlab-design-visual-amd64-core:/work/packages/core/node_modules \
  -v swanlab-design-visual-amd64-ui:/work/packages/ui/node_modules \
  -v swanlab-design-visual-amd64-docs:/work/apps/docs/node_modules \
  -v swanlab-design-visual-amd64-showcase:/work/apps/showcase/node_modules \
  "$IMAGE" bash -lc '
    npm install --global pnpm@11.0.8 --silent
    pnpm install --frozen-lockfile --store-dir /root/.cache/pnpm-store
    pnpm exec playwright test -c playwright.visual.config.ts "$@"
  ' -- "$@"
