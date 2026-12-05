import { LineChart } from '@swanlab/ui'
import type { MetricSeries } from '@swanlab/core'

const series: MetricSeries = {
  key: 'train/loss', experimentId: 'run-scale', experimentName: 'scale-run',
  points: [{ step: 0, value: 100 }, { step: 1, value: 500 }],
}

/** Same 100→500 curve in both renderers: ticks and tooltip must preserve the magnitude. */
export default function NumericScale() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
      <section data-testid="metric-format-svg" className="min-w-0">
        <h3 className="mb-2 font-mono text-caption text-foreground-muted">SVG · 100 → 500</h3>
        <LineChart series={[series]} height={300} showLegend={false} />
      </section>
      <section data-testid="metric-format-recharts" className="min-w-0">
        <h3 className="mb-2 font-mono text-caption text-foreground-muted">Recharts · 100 → 500</h3>
        <LineChart series={[series]} height={300} showLegend={false} renderer="recharts" />
      </section>
    </div>
  )
}
