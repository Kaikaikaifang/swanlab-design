# Component Guidelines

> **Status**: Phase 0b skeleton. Component specs grow from Phase 0c scenario validation outward.
> All components must conform to `design/foundations/` constraints.

---

## Component Taxonomy

SwanLab components follow a three-tier hierarchy.

### Atoms
Indivisible building blocks that map directly to token values.

| Component | Description |
|-----------|-------------|
| `StatusBadge` | Experiment / eval status indicator using status tokens |
| `FreshnessIndicator` | Live / updating / stale data freshness chip |
| `MetricValue` | Single numeric value with unit and trend direction |
| `Tag` / `Chip` | Checkpoint tag, filter pill |
| `Button` | Primary / secondary / ghost / danger variants |
| `Icon` | Icon wrapper with size and color token props |
| `Spinner` | Loading state indicator |

### Molecules
Composed from atoms, encapsulating a single interaction pattern.

| Component | Description |
|-----------|-------------|
| `ExperimentRow` | List row: status badge + name + key metrics + elapsed time |
| `EvalRow` | List row: status badge + eval name + score summary |
| `PaginationBar` | Offset or cursor pagination control |
| `FilterBar` | Query scope controls for large lists |
| `ChartPanel` | Single metric chart with downsample and loading states |
| `TruncationNotice` | "已达到单次查询上限" message with scope-reduction affordances |
| `BreadcrumbBar` | Navigation breadcrumb back to list |
| `TabBar` | Flat tab navigation within a detail page |

### Organisms
Full page regions composed from molecules.

| Component | Description |
|-----------|-------------|
| `ExperimentList` | Full experiment list with filter, sort, pagination |
| `ExperimentDetailCharts` | Multi-chart layout for a single experiment |
| `EvalScoreTable` | Score table with dataset/key filter and truncation handling |
| `ComparisonPanel` | Multi-experiment metric overlay |
| `CheckpointList` | Checkpoint list with tag filter and pagination |
| `ProjectSidebar` | Persistent project context sidebar |

---

## Naming Conventions

- **PascalCase** for component names: `StatusBadge`, `PaginationBar`.
- **kebab-case** for CSS class names and HTML attributes: `sl-status-badge`, `data-state="running"`.
- **camelCase** for props: `statusValue`, `dataContractForm`, `paginationMode`.
- Prefix all design-system CSS variables with `--sl-` (enforced by `foundation.css`).
- UnoCSS shortcuts are prefixed `sl-`: `sl-status-running`, `sl-surface-raised`.

---

## Component Contract

Every component must declare the following in its definition (props, JSDoc, or Storybook metadata):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `variant` | enum | When applicable | Named variant set (e.g. `primary | secondary | ghost | danger`) |
| `size` | enum | When applicable | `sm | md | lg` |
| `state` | enum | When applicable | `default | hover | active | disabled | loading` |
| `dataContractForm` | enum | For list components | `paginated-rows | paginated-groups | full-cap` — which data contract this component is designed for |
| `paginationMode` | enum | For pagination-aware components | `offset | cursor` |
| `responsive` | object | For layout components | Breakpoint behavior: which features collapse or simplify on mobile |

---

## State Coverage Requirements

Every component that displays data must handle all five data states. No state may be missing, even if the design is minimal.

| State | Trigger | Minimum required treatment |
|-------|---------|---------------------------|
| **Loading** | Data fetch in progress | Skeleton / spinner; no layout shift when data arrives |
| **Empty** | Fetch succeeded, zero results | Empty state illustration + explanatory text + (if applicable) action to create first item |
| **Error** | Fetch failed | Error message with retry action; never a blank white area |
| **Partial / Truncated** | Response hit the cap with no "has more" signal | `TruncationNotice` component with scope-reduction affordances |
| **Full** | Fetch succeeded, data within bounds | Normal render |

A component that collapses two of these states into one (e.g. treating "empty" and "error" identically) must justify that decision in its spec.

---

## Validation Checklist (Phase 0c)

Before a component ships, Phase 0c scenario validation must confirm:

- [ ] All five data states render correctly with real API data
- [ ] Status tokens are drawn from the token layer (no hardcoded colors)
- [ ] Dark mode renders correctly via `[data-theme="dark"]` overrides
- [ ] Pagination resets when filter or sort changes
- [ ] `CRASHED` / `FAILED` states display error summary (not just a colored badge)
- [ ] `FreshnessIndicator` is hidden on terminal-state experiments
- [ ] Truncation notice appears when response row count equals the known cap
- [ ] Touch targets are ≥ 44×44px on mobile breakpoints
- [ ] Keyboard navigation works for interactive components

---

## StatusBadge — Component Spec

The most critical atom in the system. Every experiment and eval in every list and detail view carries one.

### Variants

Eight values map to eight status token groups:

| Value | Token group | Icon |
|-------|------------|------|
| `running` | `status.running` | Animated pulse ring |
| `finished` | `status.finished` | Checkmark |
| `crashed` | `status.crashed` | X mark |
| `stopped` | `status.stopped` | Square (stop) |
| `archived` | `status.archived` | Archive box |
| `pending` | `status.pending` | Clock |
| `deleted` | `status.deleted` | Trash |
| `failed` | `status.failed` | X mark (same as crashed; distinct token) |

### Props

```ts
interface StatusBadgeProps {
  value: 'running' | 'finished' | 'crashed' | 'stopped' | 'archived' | 'pending' | 'deleted' | 'failed'
  /** For CRASHED and FAILED: short error summary shown inline in expanded variant */
  errorSummary?: string
  /** 'compact' shows icon only; 'default' shows icon + label; 'expanded' shows icon + label + errorSummary */
  variant?: 'compact' | 'default' | 'expanded'
  size?: 'sm' | 'md'
}
```

### Rules

- `errorSummary` is **required** (at the usage site, not the component level) when `value` is `crashed` or `failed` and `variant` is `expanded`.
- In list rows, `variant` defaults to `default`. In detail page headers, `variant` defaults to `expanded`.
- In compact views (mobile, tray), `variant` is `compact`. Tooltip on hover shows label + errorSummary.

### FreshnessIndicator variant

`StatusBadge` may optionally compose with `FreshnessIndicator` when `value === 'running'`. The freshness chip appears to the right of the status label. It is not part of the badge itself — it is a sibling component.

---

## PaginationBar — Component Spec

Controlled pagination for paginated rows. It does not fetch data, own URL state, or reset queries.

### Props

```ts
type CommonProps = {
  loading?: boolean
  disabled?: boolean
  className?: string
}

type OffsetPaginationBarProps = CommonProps & {
  mode: 'offset'
  page: number             // 1-based
  pages: number            // >= 0; zero means no results
  total: number            // >= 0
  size: number             // > 0; range summary only
  onPageChange: (page: number) => void
}

type CursorPaginationBarProps = CommonProps & {
  mode: 'cursor'
  hasPrevious: boolean
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}
```

### Rules

- Previous/next are native buttons. Loading, disabled and boundary states prevent every invalid callback; offset mode never emits the current page or a page outside `1...pages`.
- Offset mode shows `第 start–end 条，共 total 条` and `第 page / pages 页`. When `total=0` or `pages=0`, it shows only the total and disables both controls.
- Cursor mode never invents a page number or total unknown to the data contract.
- `size` is not a page-size selector. Phase 4 uses a consumer-owned fixed page size (20 for experiment lists, always ≤100).
- Search/filter/sort changes reset page 1 or the first cursor in the consumer. The component intentionally has no `onReset` callback.
- Direct page jumping is outside the first version. A consumer may call `onPageChange(n)` from its own input; promote that input only when repeated cross-client use justifies it.
- At ≤480px the summary and controls wrap, the current-page label remains readable, and buttons have at least 44px touch height. The page must not gain horizontal overflow.

See [Experiment List — State & Responsive Spec](./experiment-list.md) for the surrounding loading, empty, error, URL and navigation contracts.

---

## ChartPanel — Component Spec

Renders a single metric time series. Designed for the Experiment detail Charts tab.

### Props

```ts
interface ChartPanelProps {
  metricKey: string
  data: Array<{ step: number; value: number; wallTime?: number }>
  /** Series color index 1–8; maps to --sl-chart-series-{n} */
  seriesIndex?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  /** Whether multiple experiments are overlaid (comparison mode) */
  comparisonMode?: boolean
  comparisonSeries?: Array<{ experimentId: string; label: string; data: ChartPanelProps['data'] }>
  isLoading?: boolean
  error?: string
  /** Override downsample threshold (default: 500 from token) */
  downsampleThreshold?: number
}
```

### Downsampling

When `data.length > downsampleThreshold` (default 500, from `chart.downsample.threshold` token):
- Apply LTTB (Largest-Triangle-Three-Buckets) downsampling before render.
- Show a subtle indicator: "显示 500 / N 个数据点" near the chart title.
- Never silently downsample without indicating it.

### States

| State | Treatment |
|-------|-----------|
| Loading | Skeleton chart (gray placeholder lines at typical amplitude positions) |
| Empty (zero data points) | Empty state: "暂无数据" with experiment step count if available |
| Error | Error message: "加载失败" + retry button |
| Normal | Rendered chart with series color, axis labels from token |

### Series colors in comparison mode

When `comparisonMode === true`, each experiment's series uses the next color from `--sl-chart-series-{1..8}` in order. Cycle back to 1 after 8. The legend maps experiment label → series color.

---

## Chart Rendering

See [Chart Renderer Contract](./charts.md) for the stable data boundary, opt-in Recharts adapter, sampling and measured acceptance rules.

---

## Iconography

See [Icon Baseline](./icons.md) for Lucide semantics, currentColor, sizing and accessible-label rules.

---

## Pending Component Specs

The following components will be fully specified in Phase 0c scenario validation, once the backing data contracts and user tasks are confirmed:

- **Table** (generic data table with sort, column visibility, row selection)
- **FilterBar** (query scope controls: multi-select status filter, text search, date range, tag filter)
- **Run Comparison View** (multi-experiment chart overlay, diff table for config/metrics)
- **Eval Score Table** (grouped by dataset/key, with TruncationNotice, sort by score)
