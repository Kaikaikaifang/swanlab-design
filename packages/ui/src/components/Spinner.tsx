import * as React from 'react'

import styles from './Spinner.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

export interface SpinnerProps {
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg'
  /** @default 'brand' */
  color?: 'brand' | 'muted'
  className?: string
  /** Accessible label @default '加载中' */
  label?: string
}

// ── Component ──────────────────────────────────────────────────────────────

export function Spinner({
  size = 'md',
  color = 'brand',
  className = '',
  label = '加载中',
}: SpinnerProps) {
  const cls = [
    styles.spinner,
    styles[size],
    color === 'muted' ? styles.muted : '',
    className,
  ].filter(Boolean).join(' ')

  return <span className={cls} role="status" aria-label={label} />
}

Spinner.displayName = 'Spinner'
