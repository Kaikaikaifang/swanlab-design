import * as React from 'react'

import styles from './Tabs.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

export interface TabItem<T extends string = string> {
  value: T
  label: string
  disabled?: boolean
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  /** @default 'line' */
  variant?: 'line' | 'pill'
  className?: string
}

// ── Component ──────────────────────────────────────────────────────────────

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = 'line',
  className = '',
}: TabsProps<T>) {
  const listCls = [styles.list, styles[variant], className].filter(Boolean).join(' ')

  return (
    <div role="tablist" className={listCls}>
      {items.map((item) => {
        const isActive = item.value === value
        const btnCls = [
          styles.tab,
          isActive   ? styles.active   : '',
          item.disabled ? styles.disabled : '',
        ].filter(Boolean).join(' ')

        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-disabled={item.disabled}
            disabled={item.disabled}
            className={btnCls}
            onClick={() => { if (!item.disabled) onChange(item.value) }}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

Tabs.displayName = 'Tabs'
