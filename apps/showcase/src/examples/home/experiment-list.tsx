import { useState } from 'react'
import { PaginationBar, StatusBadge } from '@swanlab/ui'
import type { ExperimentStatus } from '@swanlab/core'

const experiments = [
  { name: 'resnet50-baseline', status: 'finished' as ExperimentStatus, created: '12-01 09:12', finished: '12-01 14:40' },
  { name: 'resnet50-mixup-0.2', status: 'running' as ExperimentStatus, created: '12-02 08:03', finished: '—' },
  { name: 'vit-s16-warmup', status: 'crashed' as ExperimentStatus, created: '11-30 21:47', finished: '11-30 22:02' },
  { name: 'swin-t-augment', status: 'finished' as ExperimentStatus, created: '11-29 10:15', finished: '11-29 19:58' },
]

/** One slice of the experiment list: status, name, timestamps and the controlled pagination a real page uses. */
export default function ExperimentList() {
  const [page, setPage] = useState(1)
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%', maxWidth: 640 }}>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, border: '1px solid var(--sl-border-default)', borderRadius: 8, overflow: 'hidden' }}>
        {experiments.map(run => (
          <li key={run.name} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 16, alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--sl-border-subtle)' }}>
            <span style={{ fontFamily: 'var(--sl-font-mono)', fontSize: 13 }}>{run.name}</span>
            <StatusBadge status={run.status} size="sm" />
            <span style={{ fontSize: 12, color: 'var(--sl-text-muted)', fontFamily: 'var(--sl-font-mono)' }}>创建 {run.created}</span>
            <span style={{ fontSize: 12, color: 'var(--sl-text-muted)', fontFamily: 'var(--sl-font-mono)' }}>结束 {run.finished}</span>
          </li>
        ))}
      </ul>
      <PaginationBar mode="offset" page={page} pages={12} total={231} size={20} onPageChange={setPage} />
    </div>
  )
}
