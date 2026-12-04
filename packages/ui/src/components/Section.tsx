import * as React from 'react'
import { ChevronDown, Plus } from 'lucide-react'

import styles from './Section.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

export interface SectionProps {
  title: string
  collapsible?: boolean
  defaultCollapsed?: boolean
  /** Grid columns for the card area @default 2 */
  columns?: 1 | 2 | 3 | 4
  onAdd?: () => void
  /** Label for the add button @default '添加' */
  addLabel?: string
  /** Extra controls rendered right of the title */
  headerActions?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

// ── Component ──────────────────────────────────────────────────────────────

export function Section({
  title,
  collapsible = false,
  defaultCollapsed = false,
  columns = 2,
  onAdd,
  addLabel = '添加',
  headerActions,
  className = '',
  children,
}: SectionProps) {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed)

  const wrapCls  = [styles.section, className].filter(Boolean).join(' ')
  const gridCls  = [styles.grid, styles[`cols${columns}`], collapsed ? styles.hidden : ''].filter(Boolean).join(' ')
  const btnCls   = [styles.collapseBtn, collapsed ? styles.collapsed : ''].filter(Boolean).join(' ')

  return (
    <div className={wrapCls}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          {collapsible && (
            <button
              type="button"
              className={btnCls}
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? '展开' : '折叠'}
            >
              <ChevronDown className={styles.chevron} aria-hidden="true" size={14} strokeWidth={2} />
            </button>
          )}
          <h2 className={styles.title}>{title}</h2>
        </div>

        <div className={styles.headerRight}>
          {headerActions}
          {onAdd && (
            <button type="button" className={styles.addBtn} onClick={onAdd}>
              <Plus className={styles.addIcon} aria-hidden="true" size={16} strokeWidth={2} />
              {addLabel}
            </button>
          )}
        </div>
      </header>

      <div className={gridCls}>
        {children}
      </div>
    </div>
  )
}

Section.displayName = 'Section'
