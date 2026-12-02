# swanlab-design

The design system for [SwanLab](https://github.com/SwanHubX/SwanLab) — design tokens, component guidelines, and foundations documentation for Web, Mobile, and Desktop platforms.

---

## What this is

This repository is the single source of truth for SwanLab's product experience layer:

- **Design tokens** in DTCG format, consumed as CSS custom properties or via the UnoCSS preset
- **Foundations documents** that define data-scale constraints, object lifecycle state machines, and information architecture
- **Component guidelines** that specify how every UI component must behave across its full state surface

All component and page designs across SwanLab's three platforms must conform to the constraints in this repository.

---

## Repository structure

```
swanlab-design/
├── design/
│   ├── tokens/
│   │   ├── tokens.json        # DTCG source of truth for all design tokens
│   │   ├── foundation.css     # CSS custom properties (--sl-*) generated from tokens.json
│   │   └── uno-preset.ts      # UnoCSS preset: presetSwanLab()
│   ├── foundations/
│   │   ├── README.md          # Foundations overview and usage guide
│   │   ├── data-scale.md      # Pagination principles, data contract forms, known violations
│   │   ├── state-machines.md  # Experiment/Eval lifecycle, FreshnessIndicator, cross-state rules
│   │   └── information-architecture.md  # Object hierarchy, navigation models, task mapping
│   └── components/
│       └── README.md          # Component taxonomy, contracts, StatusBadge/Pagination/Chart specs
├── docs/
│   └── index.md               # Documentation site index and quick-reference
└── README.md                  # This file
```

---

## Getting started

```bash
pnpm install
pnpm tokens:build   # Regenerates foundation.css from tokens.json
```

### Showcase site

`apps/showcase` is the design system site — Principles, Foundations, Components, Charts, Patterns, Cross-platform — with live examples (light / dark / phone), generated token and contrast tables, and numbers that come from scripts (`scripts/showcase-metrics.mjs`). Pages are Markdown under `design/showcase/`; examples are compositions under `apps/showcase/src/examples/`. It is hosted as a Raft artifact (`vite build --base ./`) or on GitHub Pages under `/swanlab-design/`.

```bash
pnpm -r build                                      # builds apps/showcase too
pnpm --filter @swanlab/showcase exec vite preview  # http://127.0.0.1:4173/swanlab-design/
```

**GitHub Pages (optional):** Settings → Pages → Source *GitHub Actions*, then a workflow with two jobs: `build` (`pnpm install --frozen-lockfile`, `pnpm -r build`, `actions/upload-pages-artifact@v3` with `path: apps/showcase/dist`) and `deploy` (`actions/deploy-pages@v4`, environment `github-pages`). The configured base `/swanlab-design/` matches the project-site URL; routes are hash-based, so no 404 fallback is needed.

### Component gallery (internal)

`apps/docs` is the internal reference consumer of the tokens and components, and of the UnoCSS preset below: its page layer (spacing, surfaces, text colors, fonts) is generated from `presetSwanLab()`, so a broken preset shows up here first. It carries the CI fixtures; the showcase is what we show.

```bash
pnpm -r build                                   # core / ui / docs production builds
pnpm --filter @swanlab/docs exec vite preview   # http://127.0.0.1:4173/swanlab-design/
```

The gallery follows the host's `data-theme` attribute (`boring` by default, `light`, `dark`, `boring-dark`); it has no theme switch of its own.

---

## Token usage

### CSS custom properties

Import `foundation.css` once at your app root:

```ts
import '@swanlab/design/tokens/foundation.css'
```

Then use the `--sl-*` variables in your styles:

```css
.my-badge {
  background-color: var(--sl-status-running-bg);
  color: var(--sl-status-running-text);
  border: 1px solid var(--sl-status-running-border);
}
```

Dark mode is handled automatically via `[data-theme="dark"]` on the `<html>` element.

### UnoCSS preset

Add `presetSwanLab()` to your UnoCSS config:

```ts
// uno.config.ts
import { defineConfig, presetUno } from 'unocss'
import presetSwanLab from '@swanlab/design/tokens/uno-preset'

export default defineConfig({
  presets: [presetUno(), presetSwanLab()],
})
```

`apps/docs/uno.config.ts` is the working example (the gallery imports the preset from `design/tokens/uno-preset.ts`). Then use the design-system shortcuts in your markup:

```html
<!-- Status badge -->
<span class="sl-status-running rounded-full px-2 py-0.5 text-sm font-medium">
  Running
</span>

<!-- Surface -->
<div class="sl-surface-raised shadow-md rounded-lg p-4">...</div>

<!-- Data freshness -->
<span class="sl-freshness-live rounded-full px-2 py-0.5 text-xs">实时</span>

<!-- Chart series color -->
<circle class="sl-chart-series-1" />
```

---

## Key constraints at a glance

- **No full-load.** Every list interface assumes large data. Pagination is the default, not the exception. See [data-scale.md](design/foundations/data-scale.md).
- **`FINISHED` is the only success state.** `CRASHED` and `FAILED` must always surface an error summary — a colored badge alone is not sufficient. See [state-machines.md](design/foundations/state-machines.md).
- **Three platforms, three jobs.** Web is the full workbench. Mobile is a monitor (two tabs). Desktop is Web plus OS integration. No feature parity across platforms. See [information-architecture.md](design/foundations/information-architecture.md).

---

## Design phases

| Phase | Description | Status |
|-------|-------------|--------|
| 0a | Product experience architecture (roles, tasks, IA, state machines, data constraints) | ✅ Confirmed 2026-11-27 |
| 0b | Token layer + foundations documentation + component guidelines skeleton | 🔄 In progress |
| 0c | Scenario-driven validation — first scenario: researcher finds experiments worth comparing | ⏳ Pending 0b |

---

## Contributing

Read the [documentation index](docs/index.md) before making changes. For component additions, follow the component contract in [design/components/README.md](design/components/README.md). Token changes go in `tokens.json` first; run `pnpm tokens:build` to propagate to `foundation.css`.

---

## Delivery and branch protection

All new frontend repositories protect `refs/heads/main` with Stamp's `release-refs` rule in `enforce` mode. Agents must work on feature branches and land changes through reviewed pull requests; direct creation, movement or deletion of `main` by an agent is refused.

This currently covers `swanlab-design`, `swanlab-web`, `swanlab-mobile` and `swanlab-desktop`. Apply the same default whenever another frontend repository is created:

```bash
stamp repo guard release-refs --add refs/heads/main --mode enforce -R Kaikaikaifang/<repository>
```

A server owner/admin must enable the rule. Normal Stamp-reviewed PR merges remain the delivery path.
