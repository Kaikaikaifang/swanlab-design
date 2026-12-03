import { LineChart } from '@swanlab/ui'
import type { MetricSeries } from '@swanlab/core'

const loss: MetricSeries = {
  key: 'train/loss',
  experimentId: 'resnet50-baseline',
  experimentName: 'resnet50-baseline',
  points: [0, 1, 2, 3, 4, 5].map(step => ({ step, value: 0.96 - step * 0.13 })),
}

/** Hover the right edge: the tooltip is positioned inside this 296px plot, not beyond it. */
export default function NarrowTooltip() {
  return (
    <div data-tooltip-container className="w-full max-w-[296px] rounded-container border border-line-hairline bg-layer-card p-2">
      <LineChart series={[loss]} height={200} showLegend={false} renderer="recharts" />
    </div>
  )
}
