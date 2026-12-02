import { useState } from 'react'
import { PaginationBar } from '@swanlab/ui'

/** Cursor pagination: the server says whether a previous or next page exists. */
export default function CursorPagination() {
  const [cursor, setCursor] = useState(2)
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <PaginationBar
        mode="cursor"
        hasPrevious={cursor > 1}
        hasNext={cursor < 5}
        onPrevious={() => setCursor(value => value - 1)}
        onNext={() => setCursor(value => value + 1)}
      />
      <p style={{ margin: '12px 0 0', fontSize: 12, color: 'var(--sl-text-muted)', fontFamily: 'var(--sl-font-mono)' }}>
        第 {cursor} 页（共 5 页，示例）
      </p>
    </div>
  )
}
