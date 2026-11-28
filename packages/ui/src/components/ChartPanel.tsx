import * as React from 'react'
import type { MetricSeries } from '@swanlab/core'

// ── Types ──────────────────────────────────────────────────────────────────

export interface ChartPanelProps {
  /** Metric name shown in the panel header */
  title: string
  /** Series to display — shell accepts the data but renders a placeholder */
  series?: MetricSeries[]
  /** Panel is loading data */
  loading?: boolean
  /** Error message, if any */
  error?: string
  className?: string
  children?: React.ReactNode
}

// ── Component ──────────────────────────────────────────────────────────────

/**
 * ChartPanel — shell container for metric charts.
 *
 * Phase 1b scope: validated token consumption + correct slot structure.
 * The chart canvas (`children`) is provided by the consuming app
 * (e.g. a Recharts / ECharts component). When no children are supplied
 * the panel renders a placeholder so layout can be validated.
 */
export function ChartPanel({
  title,
  series = [],
  loading = false,
  error,
  className = '',
  children,
}: ChartPanelProps) {
  const wrapCls = [
    'flex flex-col rounded-lg border border-[var(--sl-border-default)]',
    'bg-[var(--sl-surface-raised)] overflow-hidden',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section className={wrapCls} aria-label={title}>
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--sl-border-subtle)]">
        <h3 className="text-sm font-semibold text-[var(--sl-text-default)] truncate">
          {title}
        </h3>
        {series.length > 0 && (
          <span className="text-xs text-[var(--sl-text-muted)] shrink-0 ml-2">
            {series.length} 条曲线
          </span>
        )}
      </header>

      {/* ── Body ── */}
      <div className="relative flex-1 min-h-[180px]">
        {loading && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-[var(--sl-surface-raised)]/80 z-10"
            aria-live="polite"
            aria-label="加载中"
          >
            <span
              aria-hidden="true"
              className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--sl-brand-500)] border-t-transparent"
            />
          </div>
        )}

        {error && !loading && (
          <div
            className="absolute inset-0 flex items-center justify-center p-4"
            role="alert"
          >
            <p className="text-sm text-[var(--sl-status-crashed-text)] text-center">
              {error}
            </p>
          </div>
        )}

        {!loading && !error && !children && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-xs text-[var(--sl-text-disabled)]">暂无数据</p>
          </div>
        )}

        {children}
      </div>
    </section>
  )
}

ChartPanel.displayName = 'ChartPanel'
