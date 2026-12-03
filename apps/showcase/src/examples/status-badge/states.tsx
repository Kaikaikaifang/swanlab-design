import { StatusBadge } from '@swanlab/ui'

const statuses = ['running', 'finished', 'crashed', 'stopped', 'archived', 'pending', 'deleted', 'failed'] as const

/** All eight ExperimentStatus values, the quiet small variant, and dot-only compact rows. */
export default function StatusBadgeStates() {
  return (
    <div className="flex w-full max-w-[720px] flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {statuses.map(status => <StatusBadge key={status} status={status} />)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {statuses.map(status => <StatusBadge key={status} status={status} size="sm" showIcon={false} />)}
      </div>
      <div className="flex flex-col gap-2 border-t border-line-hairline pt-4 text-caption text-foreground-muted">
        <span className="inline-flex items-center gap-2">
          <span className="font-mono text-foreground">resnet50-baseline</span>
          <StatusBadge status="running" dot />
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="font-mono text-foreground">vit-b16-distill</span>
          <StatusBadge status="crashed" dot size="sm" />
        </span>
      </div>
    </div>
  )
}
