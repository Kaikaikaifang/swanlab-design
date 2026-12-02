import { LineChart } from '@swanlab/ui'
import { accuracy1500, loss1500, series } from '../fixtures'

/** Two 1,500-step curves in the default SVG renderer; each is sampled to 300 points by LTTB. */
export default function TwoSeries() {
  return (
    <LineChart
      height={220}
      series={[series('train/loss', 'resnet50-mixup-0.2', loss1500), series('train/accuracy', 'resnet50-mixup-0.2', accuracy1500)]}
    />
  )
}
