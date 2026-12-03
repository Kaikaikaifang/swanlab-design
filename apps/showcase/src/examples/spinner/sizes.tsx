import { Spinner } from '@swanlab/ui'

/** Spinners keep an accessible name; the visible label describes the actual operation. */
export default function SpinnerSizes() {
  return (
    <div className="flex flex-wrap items-end gap-6">
      <span className="inline-flex items-center gap-2 text-caption text-foreground-muted">
        <Spinner size="sm" label="正在保存指标" /> 保存指标
      </span>
      <span className="inline-flex items-center gap-2 text-caption text-foreground-muted">
        <Spinner size="md" label="正在加载图表" /> 加载图表
      </span>
      <span className="inline-flex items-center gap-2 text-caption text-foreground-muted">
        <Spinner size="lg" color="muted" label="正在同步实验" /> 同步实验
      </span>
    </div>
  )
}
