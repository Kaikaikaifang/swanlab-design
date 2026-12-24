# raft-ui ↔ SwanLab Token Mapping

Verified against `@botiverse/raft-ui` **0.109.2**. The compatibility block is generated at the end of `theme-boring.css`; it contains only semantic aliases to `--sl-*`, never a second palette.

## Loading contract

```text
raft-ui styles.css → SwanLab foundation.css → SwanLab theme-boring.css
```

The last file supplies both the Boring values and the raft aliases. Existing `--sl-*` consumers do not need a rename. The alias block targets `:root, .light, .dark`, so host classes and SwanLab's `data-theme` states resolve together.

## Core semantic map

| raft-ui | SwanLab / Boring | Rule |
|---|---|---|
| `--foreground`, `--foreground-muted`, `--foreground-hint`, `--foreground-disabled`, `--foreground-inverse` | `--sl-text-default / muted / disabled / inverse` | Text and disabled states use the same neutral semantics. |
| `--layer-canvas` | `--sl-surface-default` | Page canvas. |
| `--layer-sidebar` | `--sl-surface-raised` | Raised neutral frame/sidebar, not the yellow frame. |
| `--layer-card` | `--sl-surface-default` | Card/paper surface. |
| `--layer-popover` | `--sl-surface-overlay` | Overlay surface. |
| `--layer-hud` + HUD foreground | `--sl-chart-tooltip-bg` + `--sl-text-inverse` | HUD retains inverse text contrast. |
| `--layer-frame` | `--sl-surface-raised` | Neutral frame; no default yellow. |
| `--layer-frame-active` | `--sl-accent-strong` | Active frame is selected UI, not direct-you yellow. |
| `--line-strong` | `--sl-border-strong` | Strong control border. |
| `--line-seam` | `--sl-border-default` | Region seam. |
| `--line-hairline` | `--sl-border-subtle` | Content hairline. |
| `--fill-muted` | `--sl-surface-inset` | Disabled/sunken fill. |
| `--fill-strong` | `--sl-surface-raised` | Strong neutral fill. |
| `--fill-cell-selected` | `--sl-surface-inset` | Generic list-cell selection is neutral. |
| `--brand-{50…950}` | `--sl-brand-{50…950}` | Boring neutral ramp; 400 is handled by the semantic primary rule below. |
| `--attention-{50…950}` | `--sl-brand-{50…950}` | Raft pink attention becomes the same neutral action family in Boring. |
| `--brand-400`, `--attention-400` | `--sl-interactive-primary-bg` | Primary sticker uses Boring primary, not yellow or pink. |
| `--brand-strong`, `--attention-strong` | `--sl-accent-strong` | Strong action/selection ink. |
| `--brand-soft`, `--attention-soft` | `--sl-surface-inset` | Menu focus/hover and soft actions are neutral. |
| `--brand-edge` | `--sl-border-strong` | Neutral edge. |
| `--selected` | `--sl-accent-strong` | Ordinary selection only; never maps to `--you`. |
| `--selection` | `--sl-surface-inset` | Text selection is neutral. |
| `--focus-ring` | `--sl-surface-default` + `--sl-accent-strong` | Two-step focus ring remains visible on either canvas. |

## Selected content must also invert

Mapping only the background is insufficient. raft-ui's selected sticker uses `text-sticker-ink`; near-black light selection and near-white dark selection need opposite text colors:

```css
[data-active] {
  --sticker-ink: var(--sl-text-inverse);
  --sticker-medium: color-mix(in srgb, var(--sl-text-inverse) 10%, transparent);
}
```

This covers default Tabs and other `data-active` stickers without changing primary-button ink, which still uses the normal dark sticker ink on Boring's light primary fill.

## Table selection is not information color

Stable Table uses `info-soft` for selected rows. Globally remapping `info-soft` would incorrectly neutralize information banners, so the compatibility layer changes it only in the selected-row scope:

```css
table tr[aria-selected="true"],
table tr[data-selected="true"] {
  --info-soft: var(--sl-surface-inset);
}
```

Unselected information content keeps `--sl-semantic-info-bg` and its dark variants.

## Information and status families

| raft-ui | SwanLab semantic source |
|---|---|
| `--info`, `--info-strong`, `--info-muted`, `--info-soft` | `--sl-semantic-info-{icon,text,border,bg}` |
| `--success`, `--success-strong`, `--success-muted`, `--success-soft` | `--sl-status-finished-{icon,text,border,bg}` |
| `--warning`, `--warning-strong`, `--warning-muted`, `--warning-soft`, `--warning-graphic` | `--sl-semantic-warning-{icon,text,border,bg,icon}` |
| `--danger`, `--danger-strong`, `--danger-muted`, `--danger-soft` | `--sl-status-crashed-{icon,text,border,bg}` |
| `--inactive`, `--inactive-soft` | `--sl-neutral-500`, `--sl-surface-inset` |

> `--danger*` 这些别名保留 `@botiverse/raft-ui@0.109.2` 的兼容语义，不是 SwanLab 自己的动作 token。产品内的 strong 危险按钮、危险文案与边框统一使用 `color.interactive.danger.strong.*`（见 [颜色](/foundations/color)）。

Chart series and running/finished/crashed/stopped/failed statuses receive no Boring-specific recolor. Their existing default-dark variants still apply.

## Yellow allowlist (the only ordinary exceptions)

Yellow is forbidden as an implicit default for Tabs, Table selection, menus, buttons, focus, Toasts, Banners, overlays or other ordinary selection. It is allowed only when the product means one of these explicitly:

| Token | Allowed meaning | Forbidden meaning |
|---|---|---|
| `--you` → `--sl-attention-you` | A direct mention of the current user, or a deliberately located direct-you highlight. | Any ordinary selected tab, row, toggle, menu item, focus or button. |
| `--presence-busy` → `--sl-attention-you` | An agent actively working. | A selected workspace, current page or pressed control. |
| `--presence-busy-soft` → `--sl-attention-you-soft` | Soft wash paired only with the working presence. | Generic warning, selection or hover wash. |

Semantic warning orange/amber remains a warning, not a yellow-sticker exception. These rules are asserted by `scripts/check-raft-compat.mjs` across Boring, Boring Dark, host light, host dark and missing-theme states.

## Stable component outcomes

- **Tabs**: `bg-selected` uses neutral accent; `data-active` text uses inverse contrast.
- **Button primary/accent**: `attention-400` resolves to Boring primary. Outline/default buttons use foreground and card tokens.
- **Table**: selected rows use local neutral `info-soft`; sorting/focus keeps the neutral focus ring.
- **Dropdown/Context menus**: highlighted rows use neutral `brand-soft`.
- **Toast/Banner**: default/brand surfaces are neutral; info/success/warning/danger keep their information semantics.
- **Focus/overlay controls**: focus rings use surface + accent, never an implicit yellow sticker.
