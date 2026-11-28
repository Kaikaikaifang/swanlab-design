import * as React from 'react'
import type { ExperimentStatus } from '@swanlab/core'

// ── Types ──────────────────────────────────────────────────────────────────

export interface StatusBadgeProps {
  status: ExperimentStatus
  showIcon?: boolean
  className?: string
}

// ── Status config ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  ExperimentStatus,
  { label: string; icon: string; cls: string }
> = {
  running:  { label: '运行中', icon: '▶', cls: 'sl-status-running'  },
  finished: { label: '已完成', icon: '✓', cls: 'sl-status-finished' },
  crashed:  { label: '已崩溃', icon: '✕', cls: 'sl-status-crashed'  },
  stopped:  { label: '已停止', icon: '■', cls: 'sl-status-stopped'  },
  archived: { label: '已归档', icon: '◎', cls: 'sl-status-archived' },
  pending:  { label: '等待中', icon: '…', cls: 'sl-status-pending'  },
  deleted:  { label: '已删除', icon: '⊗', cls: 'sl-status-deleted'  },
  failed:   { label: '已失败', icon: '⚠', cls: 'sl-status-failed'   },
}

const BASE =
  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ' +
  'border select-none'

// ── Component ──────────────────────────────────────────────────────────────

export function StatusBadge({
  status,
  showIcon = true,
  className = '',
}: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status]
  const cls = [BASE, cfg.cls, className].filter(Boolean).join(' ')

  return (
    <span className={cls} role="status" aria-label={cfg.label}>
      {showIcon && (
        <span aria-hidden="true" className="text-[0.65em] leading-none">
          {cfg.icon}
        </span>
      )}
      {cfg.label}
    </span>
  )
}

StatusBadge.displayName = 'StatusBadge'
