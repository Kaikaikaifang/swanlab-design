import * as React from 'react'

import { Button } from './Button'
import styles from './PaginationBar.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

interface CommonPaginationBarProps {
  /** Disable both controls and expose the busy state to assistive technology. */
  loading?: boolean
  disabled?: boolean
  className?: string
}

export interface OffsetPaginationBarProps extends CommonPaginationBarProps {
  mode: 'offset'
  /** Current page, 1-based. */
  page: number
  /** Total page count. Zero is the empty-result state. */
  pages: number
  /** Total row count. */
  total: number
  /** Rows per page; used only for the visible range summary. */
  size: number
  onPageChange: (page: number) => void
}

export interface CursorPaginationBarProps extends CommonPaginationBarProps {
  mode: 'cursor'
  hasPrevious: boolean
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export type PaginationBarProps = OffsetPaginationBarProps | CursorPaginationBarProps

// ── Component ──────────────────────────────────────────────────────────────

/**
 * Controlled pagination for paginated rows. Data fetching, URL state and query
 * resets belong to the consumer; this component only emits valid navigation.
 */
export function PaginationBar(props: PaginationBarProps) {
  const { loading = false, disabled = false, className = '' } = props
  const controlsDisabled = loading || disabled
  const rootCls = [styles.root, className].filter(Boolean).join(' ')

  let summary: React.ReactNode = null
  let pageStatus: React.ReactNode = null
  let previousDisabled = controlsDisabled
  let nextDisabled = controlsDisabled
  let onPrevious: () => void
  let onNext: () => void

  if (props.mode === 'offset') {
    const { page, pages, total, size, onPageChange } = props
    const isEmpty = pages === 0 || total === 0

    previousDisabled ||= isEmpty || page <= 1
    nextDisabled ||= isEmpty || page >= pages

    const changePage = (target: number) => {
      if (controlsDisabled || !Number.isInteger(target)) return
      if (target < 1 || target > pages || target === page) return
      onPageChange(target)
    }

    onPrevious = () => changePage(page - 1)
    onNext = () => changePage(page + 1)

    if (isEmpty) {
      summary = <>共 {total} 条</>
    } else {
      const start = (page - 1) * size + 1
      const end = Math.min(page * size, total)
      summary = <>第 {start}–{end} 条，共 {total} 条</>
      pageStatus = (
        <span className={styles.pageStatus} aria-current="page">
          第 {page} / {pages} 页
        </span>
      )
    }
  } else {
    const { hasPrevious, hasNext } = props
    previousDisabled ||= !hasPrevious
    nextDisabled ||= !hasNext
    onPrevious = () => { if (!previousDisabled) props.onPrevious() }
    onNext = () => { if (!nextDisabled) props.onNext() }
  }

  return (
    <nav
      className={rootCls}
      aria-label="分页"
      aria-busy={loading || undefined}
    >
      {summary && (
        <span className={styles.summary} aria-live="polite" aria-atomic="true">
          {summary}
        </span>
      )}
      {loading && <span className={styles.srOnly} role="status">正在加载分页数据</span>}
      <div className={styles.controls}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={styles.button}
          disabled={previousDisabled}
          onClick={onPrevious}
        >
          上一页
        </Button>
        {pageStatus}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={styles.button}
          disabled={nextDisabled}
          onClick={onNext}
        >
          下一页
        </Button>
      </div>
    </nav>
  )
}

PaginationBar.displayName = 'PaginationBar'
