# Phase 0c · Scenario 01 — Experiment Detail: Charts View

**Scenario:** 研究者有 400 次实验，想找出 accuracy 最高的 3 次，然后把这 3 次的 loss 曲线并排比较。

**Entry point:** Experiment list → 点击实验行 → Charts tab。  
**Key sub-task:** 切换到 Comparison mode，从列表追加 2 次实验。

---

## Acceptance Criteria

| # | Criterion | Result |
|---|-----------|--------|
| 1 | 图表配色（8 series）全部落到 token | ✅ PASS |
| 2 | 状态徽标（RUNNING / FINISHED / CRASHED）落到 token | ✅ PASS |
| 3 | 截断提示落到 token，措辞符合规范 | ⚠️ PARTIAL — Gap #1 |
| 4 | 深浅两套主题通过 `[data-theme="dark"]` 覆写 | ✅ PASS |

---

## Token Map

### Page chrome

| Element | Token |
|---------|-------|
| Page background | `--sl-surface-default` |
| Card (ChartPanel) background | `--sl-surface-raised` |
| Card border | `--sl-border-default` |
| Card shadow | `--sl-shadow-sm` |
| Card border-radius | `--sl-radius-lg` |

### Experiment header

| Element | Token |
|---------|-------|
| Experiment name | `--sl-text-default` · `--sl-text-xl` · `--sl-weight-semibold` |
| Breadcrumb text | `--sl-text-muted` · `--sl-text-sm` |
| Tab (active) | `--sl-interactive-primary-bg` background, `--sl-interactive-primary-text` label |
| Tab (inactive) | `--sl-text-muted` label |
| Elapsed time, step count | `--sl-text-muted` · `--sl-text-sm` · `--sl-font-mono` |

### StatusBadge

| State | bg | text | border | icon |
|-------|-----|------|--------|------|
| `RUNNING` | `--sl-status-running-bg` | `--sl-status-running-text` | `--sl-status-running-border` | `--sl-status-running-icon` |
| `FINISHED` | `--sl-status-finished-bg` | `--sl-status-finished-text` | `--sl-status-finished-border` | `--sl-status-finished-icon` |
| `CRASHED` | `--sl-status-crashed-bg` | `--sl-status-crashed-text` | `--sl-status-crashed-border` | `--sl-status-crashed-icon` |
| `STOPPED_BY_USER` | `--sl-status-stopped-bg` | `--sl-status-stopped-text` | `--sl-status-stopped-border` | `--sl-status-stopped-icon` |

CRASHED obligation: error summary must appear at every entry point (list row, comparison sidebar, detail header). Error text uses `--sl-status-crashed-text`.

### FreshnessIndicator

| State | bg | text | icon | When shown |
|-------|-----|------|------|-----------|
| `live` | `--sl-freshness-live-bg` | `--sl-freshness-live-text` | `--sl-freshness-live-icon` | RUNNING only |
| `updating` | `--sl-freshness-updating-bg` | `--sl-freshness-updating-text` | `--sl-freshness-updating-icon` | RUNNING, slow refresh |
| `stale` | `--sl-freshness-stale-bg` | `--sl-freshness-stale-text` | `--sl-freshness-stale-icon` | RUNNING, network issue |
| — | (hidden) | | | All terminal states |

### ChartPanel — single experiment

| Element | Token |
|---------|-------|
| Grid lines | `--sl-chart-grid-line` |
| Axis labels | `--sl-chart-axis-label` · `--sl-text-xs` · `--sl-font-mono` |
| Tooltip background | `--sl-chart-tooltip-bg` |
| Tooltip text | `--sl-text-inverse` |
| Chart title | `--sl-text-default` · `--sl-text-sm` · `--sl-weight-medium` |
| Downsample indicator | `--sl-text-muted` · `--sl-text-xs` |
| Default series | `--sl-chart-series-1` |

### ChartPanel — comparison mode (3 experiments)

| Slot | Experiment | CSS variable | Hex |
|------|-----------|-------------|-----|
| 1 | exp-aug-v2 | `--sl-chart-series-1` | `#7c3aed` |
| 2 | exp-baseline | `--sl-chart-series-2` | `#3b82f6` |
| 3 | exp-lr-1e3 | `--sl-chart-series-3` | `#10b981` |
| 4–8 | (overflow) | `--sl-chart-series-{4..8}` | — |
| 9+ | (cycle) | back to `--sl-chart-series-1` | — |

### TruncationNotice

| Element | Token |
|---------|-------|
| Container background | `--sl-surface-inset` |
| Container border | `--sl-border-default` |
| Body text | `--sl-text-default` · `--sl-text-sm` |
| Scope-reduction button | `--sl-interactive-secondary-{bg,text,border}` |
| **Warning icon** | ⚠️ **Gap #1** — `--sl-semantic-warning-icon` does not exist yet |

Exact wording (from `data-scale.md`):
> 已达到单次查询上限（20,000 条），实际结果可能更多。请缩小查询范围以获取完整数据。

---

## Dark Mode

All semantic tokens in this scenario have `[data-theme="dark"]` overrides. Verified coverage:

| Token group | Dark override | Notes |
|-------------|-------------|-------|
| `--sl-surface-*` | ✅ | Full 4-token set |
| `--sl-text-*` | ✅ | Full 4-token set |
| `--sl-border-*` | ✅ | Full 3-token set |
| `--sl-status-{running,finished,crashed,stopped}-*` | ✅ | All 4 states, all 4 slots |
| `--sl-freshness-{live,stale}-*` | ✅ | Needed states for this scenario |
| `--sl-interactive-{primary,secondary}-*` | ✅ | Used in tabs, buttons |
| `--sl-chart-grid-line` | ✅ | `#334155` in dark |
| `--sl-chart-axis-label` | ✅ | `#94a3b8` in dark |
| `--sl-chart-tooltip-bg` | ✅ | `#0f172a` in dark |
| `--sl-chart-series-{1..8}` | **Intentionally none** | Series colors represent data identity; stable across themes. All 8 pass WCAG AA against `--sl-surface-default` (#0f172a) in dark mode. |

---

## Token Layer Gaps

### Gap #1 — `color.semantic.warning` (and `color.semantic.info`) missing

**Where found:** TruncationNotice warning icon, downsample indicator accent.

**Problem:** The TruncationNotice is not an error or status state — it is a data-quality informational notice. Using `--sl-status-stopped-*` (amber = user-stopped experiment) imports the wrong semantic meaning. No neutral `warning` or `info` group exists.

**0b backfill — add to `tokens.json`:**

```json
"color": {
  "semantic": {
    "warning": {
      "bg":     { "$value": "#fef3c7" },
      "text":   { "$value": "#b45309" },
      "border": { "$value": "#fcd34d" },
      "icon":   { "$value": "#f59e0b" }
    },
    "info": {
      "bg":     { "$value": "#dbeafe" },
      "text":   { "$value": "#1d4ed8" },
      "border": { "$value": "#93c5fd" },
      "icon":   { "$value": "#3b82f6" }
    }
  }
}
```

**Dark overrides to add in `foundation.css`:**
```css
[data-theme="dark"] {
  --sl-semantic-warning-bg: #78350f;  --sl-semantic-warning-text: #fcd34d;
  --sl-semantic-warning-border: #b45309;  --sl-semantic-warning-icon: #fbbf24;
  --sl-semantic-info-bg: #1e3a8a;  --sl-semantic-info-text: #93c5fd;
  --sl-semantic-info-border: #1d4ed8;  --sl-semantic-info-icon: #60a5fa;
}
```

### Gap #2 (minor) — No skeleton animation token

**Where found:** ChartPanel loading state uses a shimmer animation.

**Decision:** No new token needed. Convention: `skeleton = --sl-duration-slow (250ms) + --sl-ease-in-out + opacity pulse from --sl-surface-inset to --sl-surface-raised`. Document in `design/components/README.md`.

---

## Verdict

| Criterion | Pass? | Evidence |
|-----------|-------|---------|
| 8 chart series → token | ✅ | All series map to `--sl-chart-series-{n}` |
| Status badges → token | ✅ | RUNNING / FINISHED / CRASHED / STOPPED fully covered, light + dark |
| Truncation notice → token | ⚠️ PARTIAL | Layout and text: covered. Warning icon color: Gap #1 |
| Dark/light theme | ✅ | All semantic tokens have dark overrides; chart series stable by design |

**0b backfill required:** Add `color.semantic.warning` and `color.semantic.info` to `tokens.json` + `foundation.css`.
