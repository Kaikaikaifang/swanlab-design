import { Skeleton, SkeletonGroup } from '@swanlab/ui'

/** Stable loading geometry: row, text lines, then a chart block. The host owns the busy label. */
export default function SkeletonLoading() {
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-5" aria-busy="true" aria-label="正在加载实验详情">
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" width={32} height={32} />
        <div className="min-w-0 flex-1">
          <SkeletonGroup rows={2} />
        </div>
      </div>
      <SkeletonGroup rows={4} />
      <Skeleton variant="rect" height={180} />
      <span className="sr-only">正在加载实验详情</span>
    </div>
  )
}
