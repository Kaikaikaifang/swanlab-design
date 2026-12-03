import { EmptyState } from '@swanlab/ui'
import { Button } from '@botiverse/raft-ui'

/** No recorded data is not the same as a non-empty project with no matching search results. */
export default function EmptyStateVariants() {
  return (
    <div className="grid w-full max-w-[720px] grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
      <section className="rounded-container border border-line-hairline bg-layer-card">
        <EmptyState
          variant="no-data"
          action={<Button variant="outline" size="sm">创建第一个实验</Button>}
        />
      </section>
      <section className="rounded-container border border-line-hairline bg-layer-card">
        <div className="border-b border-line-hairline px-3 py-2 font-mono text-caption text-foreground-muted">搜索：resnet-404</div>
        <EmptyState
          variant="no-results"
          action={<Button variant="ghost" size="sm">清除搜索</Button>}
        />
      </section>
    </div>
  )
}
