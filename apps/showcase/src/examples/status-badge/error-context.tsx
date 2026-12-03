import { StatusBadge } from '@swanlab/ui'

const runs = [
  { name: 'resnet50-mixup-0.2', status: 'running' as const, detail: 'step 1,240 · 最近心跳 12 秒前' },
  { name: 'vit-b16-distill', status: 'crashed' as const, detail: 'CUDA out of memory · batch size 256' },
  { name: 'bert-uncased-finetune', status: 'failed' as const, detail: '指标写入失败 · 可重试，进程已退出' },
]

/** A badge names the state; the row or detail header supplies the actionable error summary. */
export default function StatusBadgeErrorContext() {
  return (
    <div className="w-full max-w-[720px] divide-y divide-line-hairline rounded-container border border-line-hairline bg-layer-card">
      {runs.map(run => (
        <div key={run.name} className="flex min-w-0 flex-col gap-2 p-3 sm:flex-row sm:items-center">
          <StatusBadge status={run.status} size="sm" />
          <div className="min-w-0">
            <div className="truncate font-mono text-caption text-foreground">{run.name}</div>
            <div className="text-caption text-foreground-muted">{run.detail}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
