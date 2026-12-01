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

Text and status labels require **4.5:1**; focus and non-text indicators require **3:1**. All 64 semantic pairs pass without exceptions. The deleted-status dark correction is documented in `design/tokens/README.md`:

- default dark: 2.29:1 → 6.93:1
- Boring Dark: 2.48:1 → 6.91:1

## Renderer migration gate (not claimed by this test suite)

When the Recharts slice lands, its own acceptance must additionally prove synchronized hover and continuous-refresh behavior with no obvious jank or leak, using up to 1,500 displayed points per series and animation disabled. If that measured slice fails, uPlot is the fallback. The current tests do not claim those unimplemented interactions are already verified, and they do not expand the legacy SVG interaction layer.
