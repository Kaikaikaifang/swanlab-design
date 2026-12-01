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
- `theme-boring.css`: Boring `:root`, shared `[data-theme="dark"]` / `[data-theme="boring-dark"]` overrides, and the inherited foundation-dark baseline required by the explicit `boring-dark` name.

Loading `theme-boring.css` after `foundation.css` makes Boring Gray the default even when a host rewrites or removes `data-theme`. Host `dark` and explicit `boring-dark` resolve to the same final variables.

Run `pnpm tokens:build:rn` to generate `packages/core/src/theme.generated.ts` with all four exports above.

## Drift checks

- `pnpm tokens:check` fails when either CSS file differs from `tokens.json`.
- `pnpm tokens:check:rn` fails when the RN output differs from `tokens.json`.
- `pnpm tokens:contrast` checks chart-series contrast independently of theme generation.
