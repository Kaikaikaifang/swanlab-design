import { LineChart } from '@swanlab/ui'
import type { MetricSeries } from '@swanlab/core'
import { a11ySeries } from '../line-chart/accessibility-summary'

const scale500: MetricSeries = {
  key: 'train/loss', experimentId: 'run-scale-500', experimentName: 'scale-500',
  points: [{ step: 9, value: 500 }],
}
const invalid: MetricSeries = {
  key: 'train/accuracy', experimentId: 'run-invalid', experimentName: 'invalid-run',
  points: [{ step: Number.NaN, value: Number.NaN }],
}

/** Same raw summary contract as the SVG, plus a 500 scale and a non-finite-only series. */
export default function RechartsAccessibilitySummary() {
  return (
    <div data-testid="recharts-a11y-summary" className="w-full">
      <LineChart series={[...a11ySeries, scale500, invalid]} height={220} renderer="recharts" />
    </div>
  )
}
