# SwanLab Design System

The SwanLab design system defines the product experience layer for SwanLab: design tokens, component guidelines, and documentation for Web, Mobile, and Desktop platforms.

**Phase status**: Phase 0b (token layer + foundations) — in progress. Phase 0c (scenario-driven validation) follows once Phase 0b is merged.

---

## Foundations

The foundations documents define constraints and structural models that every component and page must conform to.

| Document | Description |
|----------|-------------|
| [Data Scale](../design/foundations/data-scale.md) | Why full-load is prohibited, the five pagination principles, three data contract forms, known API violations |
| [State Machines](../design/foundations/state-machines.md) | Experiment / Eval / Checkpoint lifecycle, the unified FreshnessIndicator component, cross-state UI rules |
| [Information Architecture](../design/foundations/information-architecture.md) | Object hierarchy, Web / Mobile / Desktop navigation models, task mapping, detail page conventions |

---

## Tokens

| File | Description |
|------|-------------|
| [`tokens.json`](../design/tokens/tokens.json) | DTCG-format source of truth for all design tokens |
| [`foundation.css`](../design/tokens/foundation.css) | CSS custom properties (`--sl-*`) generated from tokens.json |
| [`uno-preset.ts`](../design/tokens/uno-preset.ts) | UnoCSS preset: `presetSwanLab()` with theme mapping and shortcuts |

---

## Components

| Document | Description |
|----------|-------------|
| [Component Guidelines](../design/components/README.md) | Taxonomy, naming conventions, component contract, state coverage requirements, StatusBadge / PaginationBar / ChartPanel specs |
| [Chart Renderer Contract](../design/components/charts.md) | Stable chart data boundary, opt-in Recharts adapter, sampling and measured acceptance |
| [Validation and Testing](./testing.md) | Unit/browser commands, test scope, contrast thresholds and renderer acceptance evidence |

---

## Design Constraints at a Glance

### Data scale
Every list interface assumes large data. No "load all." Pagination is the default. When a response hits a hard cap with no "has more" signal, show:

> 已达到单次查询上限（20,000 条），实际结果可能更多。请缩小查询范围以获取完整数据。

Three data contract forms: **Paginated rows** (server cursor/offset) · **Paginated groups** (group directory + per-group pagination) · **Full + explicit cap** (all rows up to limit, truncation flagged). Every list component must declare which form it uses.

### Status colors

| Status | Semantic | Token group |
|--------|----------|-------------|
| `running` | Live, in progress | `status.running` — blue |
| `finished` | Success (only green state) | `status.finished` — emerald |
| `crashed` | Abnormal termination | `status.crashed` — red |
| `stopped` | User-initiated stop | `status.stopped` — amber |
| `archived` | Soft-hidden, reversible | `status.archived` — slate |
| `pending` | Queued, not started | `status.pending` — slate |
| `deleted` | Soft-deleted | `status.deleted` — slate/faint |
| `failed` | Eval execution failure | `status.failed` — red |

**Rule**: `FINISHED` is the only "success" state. `CRASHED` and `FAILED` must always surface an error summary — not just a colored badge.

### Navigation
Web: two-layer (project list → project interior) + persistent sidebar. Mobile: two tabs only (Projects + Notifications). Desktop: Web IA + tray + system notifications. Detail pages are not navigation nodes — entered from lists, exited via breadcrumb.

---

## Phases

| Phase | Description | Status |
|-------|-------------|--------|
| 0a | Product experience architecture (roles, tasks, IA, state machines, data constraints) | ✅ Confirmed 2026-11-27 |
| 0b | Token layer + foundations documentation + component guidelines skeleton | 🔄 In progress |
| 0c | Scenario-driven validation: first scenario — "researcher finds experiments worth comparing and reads the difference" | ⏳ Pending 0b merge |
