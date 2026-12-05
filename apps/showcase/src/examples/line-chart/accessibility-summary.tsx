import { LineChart } from '@swanlab/ui'
import type { MetricSeries } from '@swanlab/core'

const loss: MetricSeries = {
  key: 'train/loss', experimentId: 'run-loss', experimentName: 'resnet50-baseline',
  points: [{ step: 0, value: 0.96 }, { step: 8, value: 0 }],
}
const accuracy: MetricSeries = {
  key: 'train/accuracy', experimentId: 'run-acc', experimentName: 'vit-b16-distill',
  points: [{ step: 0, value: 0.42 }, { step: 5, value: 0.92 }],
}
const scale100: MetricSeries = {
  key: 'train/loss', experimentId: 'run-scale-100', experimentName: 'scale-100',
  points: [{ step: 3, value: 100 }],
}
const scale120: MetricSeries = {
  key: 'train/accuracy', experimentId: 'run-scale-120', experimentName: 'scale-120',
  points: [{ step: 6, value: 120 }],
}
const empty: MetricSeries = {
  key: 'train/loss', experimentId: 'run-empty', experimentName: 'empty-run', points: [],
}

export const a11ySeries: MetricSeries[] = [loss, accuracy, scale100, scale120, empty]

/** Two末步不同、一个真实 0 值和一个空序列，全部可由图的可访问描述读出。 */
export default function AccessibilitySummary() {
  return (
    <div data-testid="line-chart-a11y-summary" className="w-full">
      <LineChart series={a11ySeries} height={200} />
    </div>
  )
}
