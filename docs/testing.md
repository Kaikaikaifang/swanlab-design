# Validation and Testing

## Commands

```bash
pnpm test                    # Vitest + Testing Library behavior tests
pnpm test:browser:install    # one-time Chromium install
pnpm test:browser            # real-browser acceptance fixtures
pnpm -r build                # core / ui / docs production builds
pnpm tokens:check            # CSS drift + raft compatibility
pnpm tokens:check:rn         # RN drift + all-color parser guard
pnpm tokens:contrast         # chart + semantic contrast
```

CI runs all of these checks on Node.js 22 (minimum 22.22.2), including Playwright Chromium installation and the complete `pnpm -r build`.

## Test scope

- **Controlled components**: PaginationBar offset/cursor behavior, boundaries, loading/disabled state, aria-current and aria-busy.
- **Charts**: stable `MetricSeries` input, token/series identity, empty/single-point geometry, 1,500-point downsampling and accessible SVG naming. Recharts is a future replaceable renderer, not part of the product API.
- **Browser acceptance**: controlled pagination, Tabs selection/focus, Boring/host light/dark/missing-theme states, 390px overflow and 44px pagination targets.
- **Icons**: Lucide semantics, decorative SVG naming, currentColor and native button labels.
- **Tokens**: chart-series contrast, text/interaction/status contrast, RN color parsing and raft compatibility effective values.

Do not duplicate test assets for ordinary components that will be replaced by raft-ui. Migration smoke tests are enough there; investment goes to charts, Table data extensions and token contracts.

## Contrast thresholds

Text and status labels require **4.5:1**; focus and non-text indicators require **3:1**. All 68 semantic pairs pass without exceptions, including the independent chart-tooltip text token (16.74:1 default dark, 19.06:1 Boring Dark). The deleted-status dark correction is documented in `design/tokens/README.md`:

- default dark: 2.29:1 → 6.93:1
- Boring Dark: 2.48:1 → 6.91:1

## Recharts renderer slice

The opt-in `renderer="recharts"` path is covered in production, while the existing SVG renderer remains the default during migration. Recharts 3.11.3 is lazy-loaded and marked external in the UI package build; product APIs expose only `MetricSeries`, `renderer` and `syncId`, never Recharts types.

Measured on the production fixture:

- First visible Recharts render: **120–141ms** on the local Chromium run.
- Two charts with the same `syncId` display synchronized tooltips on hover.
- Ten 200ms live refreshes complete with **no >500ms long task**; stopping leaves no advancing timer.
- Empty, single-point, non-finite and missing-step inputs render without NaN; missing steps are explicit nulls and are not connected.
- `accessibilityLayer` exposes the labelled chart application; Boring light/dark and 390px layouts retain token colors and fit the viewport.

Bundle impact: the lazy Recharts chunk is **444.31 KB (127.66 KB gzip)**; the docs entry changes by about **1.19 KB gzip**. The existing SVG path does not import that chunk. uPlot remains a fallback only if a future measured workload fails, not a second data model.

The current tests do not claim coverage of unimplemented product-page migration or a default-renderer switch; those remain separate decisions.
