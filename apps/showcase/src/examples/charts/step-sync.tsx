import { useId } from 'react'
import { LineChart } from '@swanlab/ui'
import type { MetricSeries } from '@swanlab/core'

const loss: MetricSeries = {
  key: 'train/loss',
  experimentId: 'resnet50-mixup-0.2',
  experimentName: 'resnet50-mixup-0.2',
  points: [
    { step: 0, value: 0.96 },
    { step: 1, value: 0.78 },
    { step: 2, value: 0.61 },
    { step: 3, value: 0.49 },
    { step: 4, value: 0.36 },
    { step: 5, value: 0.31 },
  ],
}

// Accuracy deliberately has no step 3: hovering loss step 3 must name nearest step 2.
const accuracy: MetricSeries = {
  ...loss,
  key: 'train/accuracy',
  points: [
    { step: 0, value: 0.42 },
    { step: 1, value: 0.58 },
    { step: 2, value: 0.72 },
    { step: 4, value: 0.84 },
    { step: 5, value: 0.88 },
  ],
}

/** Hover loss step 4 (both have it), then step 3 (accuracy names its nearest step 2). */
export default function StepSync() {
  // Each docs composition is independent, including Light / Dark / Both. A product section
  // should instead use one stable domain id, such as `experiment-${experimentId}-metrics`.
  const syncId = `showcase-step-sync-${useId()}`

  return (
    <div className="grid w-full max-w-[760px] grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
      {[{ title: 'train/loss', series: loss }, { title: 'train/accuracy', series: accuracy }].map(chart => (
        <section key={chart.title} className="min-w-0 rounded-container border border-line-hairline bg-layer-card p-3">
          <h3 className="mb-2 font-mono text-caption text-foreground-muted">{chart.title}</h3>
          <LineChart
            series={[chart.series]}
            height={190}
            showLegend={false}
            renderer="recharts"
            syncId={syncId}
          />
        </section>
      ))}
    </div>
  )
}
