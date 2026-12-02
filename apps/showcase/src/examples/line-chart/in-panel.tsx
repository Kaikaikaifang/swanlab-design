import { ChartPanel, LineChart } from '@swanlab/ui'
import { series, loss1500 } from '../fixtures'

/** The panel a metric card is made of: title, curve count, hover actions, the chart as the children slot. */
export default function InPanel() {
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <ChartPanel
        title="train/loss"
        series={[series('train/loss', 'resnet50-baseline', loss1500)]}
        actions={<button type="button" style={{ fontSize: 12, color: 'var(--sl-text-muted)', background: 'none', border: 0, cursor: 'pointer' }}>全屏</button>}
      >
        <LineChart height={180} series={[series('train/loss', 'resnet50-baseline', loss1500)]} showLegend={false} />
      </ChartPanel>
    </div>
  )
}
