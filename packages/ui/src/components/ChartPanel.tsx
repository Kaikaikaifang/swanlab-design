import * as React from 'react'
import type { MetricSeries } from '@swanlab/core'

import styles from './ChartPanel.module.css'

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
  /**
   * Toolbar actions rendered in the header, right of the title.
   * Visible on hover; always visible on touch devices.
   * Pass icon buttons — the panel handles layout and show/hide.
   */
  actions?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

// ── Component ──────────────────────────────────────────────────────────────

/**
 * ChartPanel — shell container for metric charts.
 *
 * Phase 1b scope: validated token consumption + correct slot structure.
 * The chart canvas (`children`) is provided by the consuming app.
 * When no children are supplied the panel renders a placeholder.
 */
export function ChartPanel({
  title,
  series = [],
  loading = false,
  error,
  actions,
  className = '',
  children,
}: ChartPanelProps) {
  const panelCls = [styles.panel, className].filter(Boolean).join(' ')

  return (
    <section className={panelCls} aria-label={title}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        <div className={styles.headerRight}>
          {series.length > 0 && (
            <span className={styles.seriesCount}>{series.length} 条曲线</span>
          )}
          {actions && (
            <div className={styles.actions}>{actions}</div>
          )}
        </div>
      </header>

      {/* ── Body ── */}
      <div className={styles.body}>
        {loading && (
          <div className={styles.loadingOverlay} aria-live="polite" aria-label="加载中">
            <span aria-hidden="true" className={styles.spinner} />
          </div>
        )}

        {error && !loading && (
          <div className={styles.errorMessage} role="alert">
            <p className={styles.errorText}>{error}</p>
          </div>
        )}

        {!loading && !error && !children && (
          <div className={styles.emptyMessage}>
            <p className={styles.emptyText}>暂无数据</p>
          </div>
        )}

        {children}
      </div>
    </section>
  )
}

ChartPanel.displayName = 'ChartPanel'
