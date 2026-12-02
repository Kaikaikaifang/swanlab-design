import { Maximize2 } from 'lucide-react'
import { ChartPanel, LineChart } from '@swanlab/ui'
import { series, loss1500 } from '../fixtures'

/** The panel a metric card is made of: title, curve count, hover actions, the chart as the children slot. */
export default function InPanel() {
  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <ChartPanel
        title="train/loss"
        series={[series('train/loss', 'resnet50-baseline', loss1500)]}
        actions={
          <button type="button" aria-label="放大：train/loss" title="放大" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--sl-text-muted)', background: 'none', border: 0, padding: 4, cursor: 'pointer' }}>
            <Maximize2 aria-hidden="true" size={16} strokeWidth={2} />
          </button>
        }
      >
        <LineChart height={180} series={[series('train/loss', 'resnet50-baseline', loss1500)]} showLegend={false} />
      </ChartPanel>
    </div>
  )
}
