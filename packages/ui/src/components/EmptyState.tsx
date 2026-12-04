import * as React from 'react'
import { ChartNoAxesColumn, Search, type LucideIcon } from 'lucide-react'

import styles from './EmptyState.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

export type EmptyStateVariant = 'no-data' | 'no-results'

export interface EmptyStateProps {
  /**
   * - `no-data`: the metric has no recorded points at all
   * - `no-results`: a filter/search returned nothing
   * @default 'no-data'
   */
  variant?: EmptyStateVariant
  title?: string
  description?: string
  /** Optional CTA rendered below the description */
  action?: React.ReactNode
  className?: string
}

// ── Defaults per variant ───────────────────────────────────────────────────

const DEFAULTS: Record<EmptyStateVariant, { title: string; description: string; icon: LucideIcon }> = {
  'no-data': {
    title:       '暂无数据',
    description: '此指标暂无记录的数据点。',
    icon:        ChartNoAxesColumn,
  },
  'no-results': {
    title:       '没有匹配的结果',
    description: '尝试调整过滤条件以查看更多结果。',
    icon:        Search,
  },
}

// ── Component ──────────────────────────────────────────────────────────────

export function EmptyState({
  variant = 'no-data',
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  const defaults = DEFAULTS[variant]
  const cls = [styles.root, className].filter(Boolean).join(' ')
  const Icon = defaults.icon

  return (
    <div className={cls} role="status">
      <Icon aria-hidden="true" className={styles.icon} strokeWidth={1.5} />
      <p className={styles.title}>{title ?? defaults.title}</p>
      <p className={styles.description}>{description ?? defaults.description}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}

EmptyState.displayName = 'EmptyState'
