import * as React from 'react'
import type { ExperimentStatus } from '@swanlab/core'

// ── Types ──────────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize    = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: React.ReactNode
}

// ── Styles ─────────────────────────────────────────────────────────────────

const BASE =
  'inline-flex items-center justify-center gap-2 font-medium rounded-md ' +
  'transition-colors duration-[150ms] ease-in-out ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
  'disabled:pointer-events-none disabled:opacity-50'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--sl-brand-600)] text-white hover:bg-[var(--sl-brand-700)] ' +
    'focus-visible:ring-[var(--sl-brand-500)]',
  secondary:
    'bg-[var(--sl-surface-raised)] text-[var(--sl-text-default)] ' +
    'border border-[var(--sl-border-default)] hover:bg-[var(--sl-surface-overlay)] ' +
    'focus-visible:ring-[var(--sl-brand-500)]',
  ghost:
    'bg-transparent text-[var(--sl-text-default)] hover:bg-[var(--sl-surface-inset)] ' +
    'focus-visible:ring-[var(--sl-brand-500)]',
  danger:
    'bg-[var(--sl-status-crashed-bg)] text-[var(--sl-status-crashed-text)] ' +
    'border border-[var(--sl-status-crashed-border)] hover:opacity-90 ' +
    'focus-visible:ring-[var(--sl-status-crashed-border)]',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-7  px-3 text-xs',
  md: 'h-9  px-4 text-sm',
  lg: 'h-11 px-6 text-base',
}

// ── Component ──────────────────────────────────────────────────────────────

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      children,
      className = '',
      disabled,
      ...rest
    },
    ref,
  ) => {
    const cls = [BASE, VARIANTS[variant], SIZES[size], className]
      .filter(Boolean)
      .join(' ')

    return (
      <button ref={ref} className={cls} disabled={disabled || loading} {...rest}>
        {loading ? (
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : icon ? (
          <span aria-hidden="true" className="shrink-0">{icon}</span>
        ) : null}
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
