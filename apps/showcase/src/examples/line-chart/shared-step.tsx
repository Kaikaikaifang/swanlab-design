import { useState, type CSSProperties } from 'react'
import { LineChart } from '@swanlab/ui'
import type { MetricSeries } from '@swanlab/core'

const stepDomain = [0, 10] as const
const loss: MetricSeries[] = [{
  key: 'loss',
  experimentId: 'run-1',
  experimentName: 'run-1',
  points: [
    { step: 0, value: 0.8 },
    { step: 2, value: 0.5 },
    { step: 4, value: 0 },
    { step: 6, value: 0.4 },
    { step: 8, value: 0.2 },
    { step: 10, value: 0.1 },
  ],
}]
const accuracy: MetricSeries[] = [{
  key: 'accuracy',
  experimentId: 'run-1',
  experimentName: 'run-1',
  points: [{ step: 1, value: 0.42 }, { step: 6, value: 0.64 }, { step: 9, value: 0.92 }],
}]

const accuracyColor = { '--sl-chart-series-1': 'var(--sl-chart-series-2)' } as CSSProperties

function valueAt(series: MetricSeries[], step: number) {
  return series[0].points.find(p => p.step === step)?.value ?? '此步暂无数值'
}

export default function SharedStep() {
  const [selectedStep, setSelectedStep] = useState<number | null>(null)
  const [previewStep, setPreviewStep] = useState<number | null>(null)
  const stepProps = { stepDomain, selectedStep, previewStep, onPreviewStepChange: setPreviewStep, onSelectStep: setSelectedStep }

  return (
    <div className="w-full" data-testid="line-chart-shared-step">
      <div role="status" aria-atomic="true">
        {selectedStep === null ? '' : `step ${selectedStep}，loss ${valueAt(loss, selectedStep)}，accuracy ${valueAt(accuracy, selectedStep)}`}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LineChart series={loss} {...stepProps} />
        <div style={accuracyColor}>
          <LineChart series={accuracy} {...stepProps} />
        </div>
      </div>
    </div>
  )
}
