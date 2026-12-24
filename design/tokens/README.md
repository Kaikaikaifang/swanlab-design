# Token Source and Generated Themes

`tokens.json` is the only color/value source. Do not hand-edit generated CSS or `theme.generated.ts`, and do not copy theme overrides into a second palette.

## Modes

Mode overrides live on the individual token at `$extensions.modes`:

```json
{
  "$value": "oklch(0.759 0.155 92.93)",
  "$extensions": {
    "modes": {
      "boring": "oklch(0.70 0 0)",
      "boring-dark": "oklch(0.55 0 0)"
    }
  }
}
```

Resolution order:

| Output | Mode sequence | Shape |
|---|---|---|
| `theme` | default | Full theme |
| `themeDark` | `dark` only | Partial override tree, retained for compatibility |
| `themeBoring` | default → `boring` | Full theme; no consumer merge |
| `themeBoringDark` | default → `dark` → `boring` → `boring-dark` | Full theme; no consumer merge |

Chart series and information-status colors have no Boring-specific recolor. Their default `dark` variants still apply in `themeBoringDark`; this is inherited foundation behavior, not a Boring theme override.

## Generated files

Run `pnpm tokens:build` to generate:

- `foundation.css`: default `:root` plus `[data-theme="dark"]`.
- `theme-boring.css`: Boring `:root` plus an explicit local `[data-theme="boring"]` scope, shared `[data-theme="dark"]` / `[data-theme="boring-dark"]` overrides, and the inherited foundation baselines required by the explicit `boring-dark` name and by a light island below a dark root.

Loading `theme-boring.css` after `foundation.css` makes Boring Gray the default even when a host rewrites or removes `data-theme`. Host `dark` and explicit `boring-dark` resolve to the same final variables. A nested `[data-theme="boring"]` restores both Boring light values and inherited foundation light values, so local light/dark islands do not leak an ancestor's mode.

Run `pnpm tokens:build:rn` to generate `packages/core/src/theme.generated.ts` with all four exports above.

## RN color output

Only tokens whose resolved DTCG type is `color` enter the color converter. OKLCH is converted through OKLab and linear sRGB to gamma-encoded `#rrggbb` (or `#rrggbbaa`), using per-channel `[0,1]` clipping for out-of-gamut values. Existing hex colors and all non-color values stay unchanged; CSS continues to use the original OKLCH strings.

The generator includes reference assertions for default yellow, Boring neutrals, alpha, gamut clipping and non-color payloads. `tokens:check:rn` additionally traverses every color leaf in all four exports with `@react-native/normalize-colors`, so an unsupported CSS-only color cannot silently reach a StyleSheet.

## raft-ui compatibility

The end of `theme-boring.css` contains the semantic alias layer for raft-ui 0.109.2. It maps surfaces, text, lines, fills, brand/attention and status families to the same `--sl-*` values, with neutral ordinary selection and a small documented yellow allowlist for direct-you/agent-working only. See [raft-mapping.md](./raft-mapping.md) for the complete mapping and selected-sticker/table-row rules.

## Drift checks

- `pnpm tokens:check` fails when either CSS file differs from `tokens.json`, or the raft compatibility effective-value/contrast guard fails.
- `pnpm tokens:check:rn` fails when the RN output differs from `tokens.json`, any color leaf is not RN-parseable, or a reference/shape assertion fails.
- `pnpm tokens:contrast` checks chart-series contrast independently of theme generation, then checks 120 text/interaction/status pairs (92 at 4.5:1, 28 non-text focus/boundary pairs at 3:1) across default light/dark and Boring light/dark.

## Danger semantics

`color.interactive.danger.strong.*` is the design system's single strong-destructive family, aligned with Cloud's destructive action tokens:

- `surface` `#d32f2f` + `foreground` `#fafafa` = **4.77:1** in all four host modes; `hover` is explicit (`#b91c1c` light / `#dc2626` dark, label **6.20:1 / 4.63:1**), never opacity or a `/90` mix.
- `text` is `#b91c1c` light / `#fca5a5` dark for destructive copy on neutral surfaces; `border` is `#b91c1c` / `#f87171`.
- `color.status.crashed` remains the soft status/presentation family; it is not the fill for a destructive button.
- The legacy flat `interactive.danger.bg/text/border` keys remain for existing consumers and stay aligned with `strong.surface/foreground/border`. Default and Boring themes share the same danger colors; only dark mode changes `hover`, `text`, and `border`.

## Contrast corrections

The deleted-status dark text was corrected without changing its muted semantic role:

- default dark: `#57534e` → `#a8a29e`, measured **2.29:1 → 6.93:1** on `#1c1917`.
- Boring Dark: `oklch(0.45 0 0)` → `oklch(0.70 0 0)`, measured **2.48:1 → 6.91:1** on `oklch(0.19 0 0)`.

The default SVG `LineChart` drew its X and Y labels with `color.text.disabled` instead of the chart's own `color.chart.axis.label`, the value the Recharts renderer already used. On the default surface that measured **2.52:1 → 4.80:1** (default light), **2.29:1 → 6.93:1** (default dark), **2.67:1 → 4.85:1** (Boring light) and **2.24:1 → 6.24:1** (Boring Dark); on the raised `ChartPanel` surface the new values are 4.59:1, 6.01:1, 4.72:1 and 5.82:1. `pnpm tokens:contrast` now gates the axis-label token on both surfaces.

All 120 consumed text/interaction/status pairs now meet the 4.5:1 text and 3:1 non-text thresholds; there are no contrast-failure exceptions.

`color.chart.tooltip.text` is an independent `#fafaf9` token in every mode, rather than a reuse of `text.inverse`. Measured contrast is **16.74:1** on the default-dark tooltip background and **19.06:1** on the Boring Dark background.

The raft-ui HUD (toast, tooltip) is that same surface: `--layer-hud` is `color.chart.tooltip.bg`, so its text aliases (`--layer-hud-foreground`, `--foreground-on-hud`) read `color.chart.tooltip.text`, and `--foreground-on-hud-muted` is a 70% mix of that text into the background (≥ 10:1 in every mode). Mapping the foreground to `text.inverse` instead made the dark toast 1:1 — inverse is dark in dark modes — while every static pair still passed, because no pair described the HUD. `check-raft-compat.mjs` now asserts both HUD tiers against the HUD surface in all five host states (35 contrast checks).
