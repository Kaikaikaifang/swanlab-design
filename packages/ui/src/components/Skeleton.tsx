import * as React from 'react'

import styles from './Skeleton.module.css'

// ── Skeleton ───────────────────────────────────────────────────────────────

export interface SkeletonProps {
  /** @default 'rect' */
  variant?: 'text' | 'rect' | 'circle'
  width?: string | number
  height?: string | number
  className?: string
}

export function Skeleton({
  variant = 'rect',
  width,
  height,
  className = '',
}: SkeletonProps) {
  const cls = [styles.skeleton, styles[variant], className].filter(Boolean).join(' ')
  const style: React.CSSProperties = {}
  if (width  !== undefined) style.width  = typeof width  === 'number' ? `${width}px`  : width
  if (height !== undefined) style.height = typeof height === 'number' ? `${height}px` : height

  return <span className={cls} style={style} aria-hidden="true" />
}

Skeleton.displayName = 'Skeleton'

// ── SkeletonGroup ──────────────────────────────────────────────────────────

export interface SkeletonGroupProps {
  /** Number of text rows @default 3 */
  rows?: number
  className?: string
}

/** Pre-built multi-row text skeleton for content placeholders. */
export function SkeletonGroup({ rows = 3, className = '' }: SkeletonGroupProps) {
  return (
    <div
      className={[styles.group, className].filter(Boolean).join(' ')}
      aria-hidden="true"
      aria-label="加载中"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === rows - 1 ? '60%' : '100%'}
        />
      ))}
    </div>
  )
}

SkeletonGroup.displayName = 'SkeletonGroup'
