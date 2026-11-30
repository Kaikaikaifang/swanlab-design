import * as React from 'react'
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

const STATUS_CONFIG: Record<ExperimentStatus, { label: string; icon: string }> = {
  running:  { label: '运行中', icon: '▶' },
  finished: { label: '已完成', icon: '✓' },
  crashed:  { label: '已崩溃', icon: '✕' },
  stopped:  { label: '已停止', icon: '■' },
  archived: { label: '已归档', icon: '◎' },
  pending:  { label: '等待中', icon: '…' },
  deleted:  { label: '已删除', icon: '⊗' },
  failed:   { label: '已失败', icon: '⚠' },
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

  return (
    <span className={cls} role="status" aria-label={cfg.label}>
      {showIcon && (
        <span aria-hidden="true" className={styles.icon}>{cfg.icon}</span>
      )}
      {cfg.label}
    </span>
  )
}

StatusBadge.displayName = 'StatusBadge'
