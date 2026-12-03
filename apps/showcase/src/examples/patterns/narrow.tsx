import { useState } from 'react'
import { PaginationBar, StatusBadge } from '@swanlab/ui'
import type { ExperimentStatus } from '@swanlab/core'

const runs = [
  { name: 'resnet50-baseline-with-a-very-long-experiment-name', status: 'finished' as ExperimentStatus, created: '12-01 09:12', finished: '12-01 14:40' },
  { name: 'resnet50-mixup-0.2', status: 'running' as ExperimentStatus, created: '12-02 08:03', finished: '—' },
  { name: 'vit-s16-warmup', status: 'crashed' as ExperimentStatus, created: '11-30 21:47', finished: '11-30 22:02' },
]

/** Real viewport media query: at ≤480px metadata moves below name/status instead of forcing columns. */
export default function NarrowPattern() {
  const [page, setPage] = useState(1)
  return (
    <div className="showcase-narrow-demo w-full max-w-[760px]">
      <style>{`
        .showcase-narrow-row { display:grid; grid-template-columns:minmax(0,1fr) auto auto auto; gap:12px; align-items:center; padding:10px 12px; }
        .showcase-narrow-name { min-width:0; overflow-wrap:anywhere; }
        @media (max-width:480px) {
          .showcase-narrow-row { grid-template-columns:minmax(0,1fr) auto; gap:6px 10px; }
          .showcase-narrow-created { grid-column:1; }
          .showcase-narrow-finished { grid-column:2; text-align:right; }
        }
      `}</style>
      <ul className="m-0 list-none divide-y divide-line-hairline rounded-container border border-line-hairline bg-layer-card p-0">
        {runs.map(run => (
          <li key={run.name} className="showcase-narrow-row">
            <span className="showcase-narrow-name font-mono text-caption text-foreground">{run.name}</span>
            <StatusBadge status={run.status} size="sm" />
            <span className="showcase-narrow-created font-mono text-mono-meta text-foreground-hint">创建 {run.created}</span>
            <span className="showcase-narrow-finished font-mono text-mono-meta text-foreground-hint">结束 {run.finished}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <PaginationBar mode="offset" page={page} pages={8} total={74} size={10} onPageChange={setPage} />
      </div>
    </div>
  )
}
