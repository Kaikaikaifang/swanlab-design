# Validation and Testing

## Commands

```bash
pnpm test                    # Vitest + Testing Library behavior tests
pnpm test:browser:install    # one-time Chromium install
pnpm test:browser            # real-browser acceptance: apps/docs fixtures + apps/showcase site
pnpm test:visual:showcase:docker               # compare full-route goldens in the pinned Linux image
pnpm test:visual:showcase:docker -- --update-snapshots  # explicitly rewrite baselines after review
pnpm -r build                # core / ui / docs / showcase production builds
node scripts/showcase-metrics.mjs [--check]   # the showcase's "at a glance" numbers, from the scripts above
pnpm tokens:check            # CSS drift + raft compatibility
pnpm tokens:check:rn         # RN drift + all-color parser guard
pnpm tokens:contrast         # chart + semantic contrast
```

CI runs the core, token and behavior checks on Node.js 22 (minimum 22.22.2), including Playwright Chromium installation, the complete `pnpm -r build` and the showcase metrics freshness check. Exact visual comparisons run separately in the pinned Playwright Linux image used by the local Docker command.

## Test scope

- **Controlled components**: PaginationBar offset/cursor behavior, boundaries, loading/disabled state, aria-current and aria-busy. Button / Section header focus uses the neutral accent token, with desktop-compact and 44×44px coarse-pointer targets both measured.
- **Charts**: stable `MetricSeries` input, token/series identity, empty/single-point geometry, 1,500-point downsampling and accessible SVG naming. For the Recharts adapter: common sampling coordinates (complete curves stay unbroken, real gaps stay `null`, budget held, single-series parity with the SVG sample), step-based tooltip resolution and the explicit nearest-step note. Recharts is a replaceable renderer, not part of the product API.
- **Browser acceptance**: controlled pagination, Tabs selection/focus, Boring/host light/dark/missing-theme states, 390px overflow and 44px pagination targets. Gallery page layer: `apps/docs` consumes `presetSwanLab()` through UnoCSS, and browser tests assert that the page surface, padding, section spacing and fonts come from the tokens in Boring and follow `data-theme=boring-dark` — the layer that stayed unstyled, and green, while only component-level styles were asserted. Chart data correctness: both tooltips of a synced pair assert step **and** value (loss step 4 → accuracy step 4 = 3, not row 4 = step 100), a missing step renders the explicit nearest-step note, and SVG path subpath counts prove continuous input stays one curve while a real gap breaks. Sync-store tests also cover multiple listeners, last-unmount reclamation, dynamic ids, repeated mounts and late callbacks that must not recreate a stale group. The default SVG and Recharts share `ChartA11ySummary`; CDP verifies the real Recharts AX description for differing末步, zero, empty/non-finite and 100/500 magnitude, not just its DOM.
- **Icons**: Lucide semantics, decorative SVG naming, currentColor and native button labels.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, computed `animation-name` is `none` for Skeleton, standalone Spinner and the embedded Button / ChartPanel spinners; their textual loading status remains.
- **Tokens**: chart-series contrast, text/interaction/status contrast, RN color parsing and raft compatibility effective values (including the inverse sticker ink under `[data-active]` and a checked SegmentedControl item, and the HUD's title and description tiers against the HUD surface in every host state — the pair a dark toast was 1:1 on while every static check was green).
- **Showcase site** (`apps/showcase`): a Vitest content test resolves every `example` block to a composition, every link to a page, a heading or a file on disk, and the numbers the home page states against `metrics.json`; `showcase-metrics.mjs --check` refuses a stale file. Playwright (`showcase` project, port 4174) covers the site-wide theme switch, every sidebar route at 1280 and 390px without console errors or overflow, the example toolbar, component anatomy and token / contrast tables. Ordinary previews keep real theme frames; Raft artifacts use local ThemeScope divs. All four modes share one canvas position, warmed modules do not flash Skeletons, and artifact Phone is content-height rather than a blank fixed canvas. Component, chart and pattern behavior includes exact/missing-step sync, narrow tooltips, list search/page/error/retry and real Toast portals.

## Visual goldens

The visual project lives in `tests/browser/showcase.visual.spec.ts` and `playwright.visual.config.ts`. The reviewed core plus component expansions A/B cover `/`, `/charts/sync`, `/components/status-badge`, `/components/section`, `/components/empty-state`, `/components/line-chart` and `/components/line-chart-recharts`, each at **desktop 1280×900 and phone 390×844, in both Boring light and dark**. These 28 page baselines plus four phone chart-element baselines (32 PNGs) are checked into `design/showcase-goldens/`. The source still contains a manifest for every Markdown route, section indexes, `/about/testing` and all ADRs; `SHOWCASE_VISUAL_ALL=1` expands it only after the minimal matrix is green in CI. Missing baselines always fail rather than being created implicitly.

- A phone page golden is one viewport tall: the document does not grow and the article scrolls inside it, so on the two LineChart routes the page capture stops inside the plot, above the x-axis. The chart-element goldens (`components--line-chart[-recharts]-chart-phone-{light,dark}.png`: the SVG that carries the curve and the axis, 308×220 CSS px) close that gap. Before the pixel comparison the test asserts the labels the renderers derive from the raw 0..1499 steps (SVG `0 / 500 / 1000`, Recharts `0 / 400 / 800 / 1200 / 1499`), that every label box lies inside the captured element and that the whole element is on screen. After it, the same capture must equal the golden's bytes, change when the labels are hidden and return when they are restored. They are headless Chromium pixels at a phone viewport: no physical device and no screen reader is involved.
- Use the pinned `mcr.microsoft.com/playwright:v1.65.1-noble` **linux/amd64** image for both generation and comparison (Docker Desktop uses emulation on Apple Silicon). Host-browser screenshots and a different CPU architecture are not substitutes for this shared environment.
- Fonts are local and awaited; data is fixed; full-page captures use CSS scale and disabled animation. Playwright retries until consecutive captures stabilize. No arbitrary sleep or relaxed pixel threshold is used: `threshold=0`, `maxDiffPixels=0`. Stability comes from the real readiness in `settle()` — fonts loaded, no skeleton or loading fallback, every CSS transition finished — and from `animations: 'disabled'`. No capture stylesheet is applied: in the pinned Playwright 1.65.1, `toHaveScreenshot` reads a stylesheet only from `stylePath`, and the inline `style` the page goldens used to pass was silently ignored. Icons are therefore compared with their natural anti-aliasing; geometry, position and color still compare.
- `pnpm test:visual:showcase:docker` compares only (`-- -g "chart element"` runs the four chart-element goldens alone). `... -- --update-snapshots` intentionally rewrites expected images after review; CI uses `updateSnapshots="none"` and uploads `test-results` on failure.
- Review the expected, actual and diff PNGs in `test-results/` before updating. A real product defect is a separate small PR, not a baseline rewrite.
- These are default-route goldens, not interaction goldens: hover/focus, an open Toast, a collapsed Section, typed search and a dragged overlay remain behavior-test or explicit interaction-evidence responsibilities. RN devices and Tauri windows are also outside this Web matrix.


Do not duplicate test assets for ordinary components that will be replaced by raft-ui. Migration smoke tests are enough there; investment goes to charts, Table data extensions and token contracts.

## Contrast thresholds

Text and status labels require **4.5:1**; focus and non-text indicators require **3:1**. All 120 semantic pairs pass without exceptions, including the independent chart-tooltip text token (16.74:1 default dark, 19.06:1 Boring Dark) and the chart axis-label token on both the default and the raised chart surface. A browser test also measures the real default-SVG and Recharts ticks against their real surface in all four host themes (`>= 4.5:1`); the default themes are shown by re-declaring `foundation.css` after the Boring layer, because the site itself cannot leave Boring. The deleted-status dark correction is documented in `design/tokens/README.md`:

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
