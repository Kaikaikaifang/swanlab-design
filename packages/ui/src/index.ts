/**
 * @swanlab/ui — React component library
 * Consumes @swanlab/core types and design/tokens/foundation.css tokens.
 */

// ── Existing components ────────────────────────────────────────────────────
export { Button }      from './components/Button'
export { StatusBadge } from './components/StatusBadge'
export { ChartPanel }  from './components/ChartPanel'

// ── Phase 3 components ─────────────────────────────────────────────────────
export { Tabs }             from './components/Tabs'
export { Section }          from './components/Section'
export { Skeleton, SkeletonGroup } from './components/Skeleton'
export { Spinner }          from './components/Spinner'
export { EmptyState }       from './components/EmptyState'
export { LineChart }        from './components/LineChart'
export { ResizableOverlay, fitResizableSize } from './components/ResizableOverlay'

// ── Phase 4 components ─────────────────────────────────────────────────────
export { PaginationBar } from './components/PaginationBar'

// ── Types ──────────────────────────────────────────────────────────────────
export type { ButtonProps, ButtonVariant, ButtonSize }     from './components/Button'
export type { StatusBadgeProps }                           from './components/StatusBadge'
export type { ChartPanelProps }                            from './components/ChartPanel'
export type { TabItem, TabsProps }                         from './components/Tabs'
export type { SectionProps }                               from './components/Section'
export type { SkeletonProps, SkeletonGroupProps }          from './components/Skeleton'
export type { SpinnerProps }                               from './components/Spinner'
export type { EmptyStateProps, EmptyStateVariant }         from './components/EmptyState'
export type { LineChartProps, LineChartRenderer }         from './components/LineChart'
export type {
  ResizableOverlayProps,
  ResizableOverlaySize,
  ResizableOverlayLimits,
  ResizableOverlayHandle,
} from './components/ResizableOverlay'
export type {
  PaginationBarProps,
  OffsetPaginationBarProps,
  CursorPaginationBarProps,
} from './components/PaginationBar'
