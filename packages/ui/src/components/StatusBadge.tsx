import * as React from 'react'
import {
  Archive, Check, Clock3, Play, Square, Trash2, TriangleAlert, X,
  type LucideIcon,
} from 'lucide-react'
import type { ExperimentStatus } from '@swanlab/core'

import styles from './StatusBadge.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

export interface StatusBadgeProps {
  status: ExperimentStatus
  showIcon?: boolean
  /** @default 'md' */
  size?: 'sm' | 'md'
  /**
   * Dot-only mode: renders a small colored circle with no label text.
   * Useful in compact table cells. Provide an accessible container label.
   */
  dot?: boolean
  className?: string
}

// ── Status config ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<ExperimentStatus, { label: string; icon: LucideIcon }> = {
  running:  { label: '运行中', icon: Play },
  finished: { label: '已完成', icon: Check },
  crashed:  { label: '已崩溃', icon: X },
  stopped:  { label: '已停止', icon: Square },
  archived: { label: '已归档', icon: Archive },
  pending:  { label: '等待中', icon: Clock3 },
  deleted:  { label: '已删除', icon: Trash2 },
  failed:   { label: '已失败', icon: TriangleAlert },
}

// ── Component ──────────────────────────────────────────────────────────────

export function StatusBadge({
  status,
  showIcon = true,
  size = 'md',
  dot = false,
  className = '',
}: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status]
  const cls = [
    styles.badge,
    styles[status],
    size === 'sm' ? styles.sm : '',
    dot ? styles.dotOnly : '',
    className,
  ].filter(Boolean).join(' ')

  if (dot) {
    return (
      <span className={cls} role="status" aria-label={cfg.label} />
    )
  }

  const Icon = cfg.icon
  return (
    <span className={cls} role="status" aria-label={cfg.label}>
      {showIcon && <Icon aria-hidden="true" className={styles.icon} />}
      {cfg.label}
    </span>
  )
}

StatusBadge.displayName = 'StatusBadge'
