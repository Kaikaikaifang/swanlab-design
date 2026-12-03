# Validation and Testing

## Commands

```bash
pnpm test                    # Vitest + Testing Library behavior tests
pnpm test:browser:install    # one-time Chromium install
pnpm test:browser            # real-browser acceptance: apps/docs fixtures + apps/showcase site
pnpm -r build                # core / ui / docs / showcase production builds
node scripts/showcase-metrics.mjs [--check]   # the showcase's "at a glance" numbers, from the scripts above
pnpm tokens:check            # CSS drift + raft compatibility
pnpm tokens:check:rn         # RN drift + all-color parser guard
pnpm tokens:contrast         # chart + semantic contrast
```

CI runs all of these checks on Node.js 22 (minimum 22.22.2), including Playwright Chromium installation, the complete `pnpm -r build` and the showcase metrics freshness check.

## Test scope

- **Controlled components**: PaginationBar offset/cursor behavior, boundaries, loading/disabled state, aria-current and aria-busy.
- **Charts**: stable `MetricSeries` input, token/series identity, empty/single-point geometry, 1,500-point downsampling and accessible SVG naming. For the Recharts adapter: common sampling coordinates (complete curves stay unbroken, real gaps stay `null`, budget held, single-series parity with the SVG sample), step-based tooltip resolution and the explicit nearest-step note. Recharts is a replaceable renderer, not part of the product API.
- **Browser acceptance**: controlled pagination, Tabs selection/focus, Boring/host light/dark/missing-theme states, 390px overflow and 44px pagination targets. Gallery page layer: `apps/docs` consumes `presetSwanLab()` through UnoCSS, and browser tests assert that the page surface, padding, section spacing and fonts come from the tokens in Boring and follow `data-theme=boring-dark` — the layer that stayed unstyled, and green, while only component-level styles were asserted. Chart data correctness: both tooltips of a synced pair assert step **and** value (loss step 4 → accuracy step 4 = 3, not row 4 = step 100), a missing step renders the explicit nearest-step note, and SVG path subpath counts prove continuous input stays one curve while a real gap breaks.
- **Icons**: Lucide semantics, decorative SVG naming, currentColor and native button labels.
- **Tokens**: chart-series contrast, text/interaction/status contrast, RN color parsing and raft compatibility effective values (including the inverse sticker ink under `[data-active]` and a checked SegmentedControl item, and the HUD's title and description tiers against the HUD surface in every host state — the pair a dark toast was 1:1 on while every static check was green).
- **Showcase site** (`apps/showcase`): a Vitest content test resolves every `example` block to a composition, every link to a page, a heading or a file on disk (pages checkpoint B has not written are an explicit, shrinking list), and the numbers the home page states against `metrics.json`; `showcase-metrics.mjs --check` refuses a stale file. Playwright (`showcase` project, port 4174) covers the site-wide theme switch (both `data-theme` and the raft-ui class, persisted across reload), every sidebar route at 1280 and 390px without console errors or overflow, the example toolbar (Page inline; Light / Dark / Both in frames of their own with the theme on the frame's `<html>` — a light frame is white on a dark page and a dark frame `oklch(0.235 0 0)` on a light page, Both shows both, frames size to their content; the 375px phone frame; the code panel), component page anatomy (status, trade-off note, import line, do & don't) and the token / contrast tables.

Do not duplicate test assets for ordinary components that will be replaced by raft-ui. Migration smoke tests are enough there; investment goes to charts, Table data extensions and token contracts.

## Contrast thresholds

Text and status labels require **4.5:1**; focus and non-text indicators require **3:1**. All 68 semantic pairs pass without exceptions, including the independent chart-tooltip text token (16.74:1 default dark, 19.06:1 Boring Dark). The deleted-status dark correction is documented in `design/tokens/README.md`:

- default dark: 2.29:1 → 6.93:1
- Boring Dark: 2.48:1 → 6.91:1

## Recharts renderer slice

The opt-in `renderer="recharts"` path is covered in production, while the existing SVG renderer remains the default during migration. Recharts 3.11.3 is lazy-loaded and marked external in the UI package build; product APIs expose only `MetricSeries`, `renderer` and `syncId`, never Recharts types.

Measured on the production fixture:

- First visible Recharts render: **120–141ms** on the local Chromium run.
- Two charts with the same `syncId` synchronize tooltips by training step on hover; a step one chart has no row for is shown as the explicitly named nearest step.
- Ten 200ms live refreshes complete with **no >500ms long task**; stopping leaves no advancing timer.
- Empty, single-point, non-finite and missing-step inputs render without NaN. All series of a chart are sampled on common steps: two complete 1,500-step curves at a 300-point budget are one path each (previously 191 and 192 fragments), a curve that really lacks steps 500–999 breaks exactly once, and missing steps stay explicit nulls that are not connected.
- `accessibilityLayer` exposes the labelled chart application; Boring light/dark and 390px layouts retain token colors and fit the viewport.

Bundle impact (main with #18 and the gallery page layer): the lazy Recharts chunk is **446.15 KB (127.75 KB gzip)**; the docs entry is **169.85 KB (54.92 KB gzip)** plus **38.08 KB CSS (7.90 KB gzip)**, which includes the UnoCSS utilities and reset. The existing SVG path does not import the Recharts chunk. uPlot remains a fallback only if a future measured workload fails, not a second data model.

The current tests do not claim coverage of unimplemented product-page migration or a default-renderer switch; those remain separate decisions.
