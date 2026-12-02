import { LineChart } from '@swanlab/ui'
import { accuracy1500, loss1500, lossSparse, series } from '../fixtures'

/**
 * Opt-in Recharts renderer with the common-step sampling from #18: two complete curves stay
 * one path each; next to them, a curve logged every other step keeps its real gaps (it
 * breaks where the data has no point, it is not padded with nulls where the other curve had one).
 */
export default function CommonSteps() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, width: '100%', maxWidth: 900 }}>
      <LineChart height={180} renderer="recharts" series={[series('train/loss', 'resnet50-baseline', loss1500), series('train/accuracy', 'resnet50-baseline', accuracy1500)]} />
      <LineChart height={180} renderer="recharts" series={[series('train/loss', 'dense', loss1500), series('train/loss', 'every-other-step', lossSparse)]} />
    </div>
  )
}
