import { useState } from 'react'
import { PaginationBar } from '@swanlab/ui'

/** Offset pagination, controlled: the page lives in the caller (a URL in the real list). */
export default function OffsetPagination() {
  const [page, setPage] = useState(2)
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <PaginationBar mode="offset" page={page} pages={12} total={231} size={20} onPageChange={setPage} />
      <p style={{ margin: '12px 0 0', fontSize: 12, color: 'var(--sl-text-muted)', fontFamily: 'var(--sl-font-mono)' }}>
        调用方状态 page = {page}
      </p>
    </div>
  )
}
