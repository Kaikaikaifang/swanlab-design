import { LineChart } from '@swanlab/ui'
import { accuracy1500, loss1500, series } from '../fixtures'

/** The same MetricSeries contract as SVG, with tooltip, active points and two-series comparison. */
export default function RechartsInteractive() {
  return (
    <LineChart
      renderer="recharts"
      height={220}
      series={[
        series('train/loss', 'resnet50-mixup-0.2', loss1500),
        series('train/accuracy', 'resnet50-mixup-0.2', accuracy1500),
      ]}
    />
  )
}
