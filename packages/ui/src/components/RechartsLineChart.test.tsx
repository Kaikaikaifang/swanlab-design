import { describe, expect, it } from 'vitest'
import type { MetricSeries } from '@swanlab/core'

import { toAlignedRows, toRendererSeries } from './RechartsLineChart'

const series = (key: string, points: MetricSeries['points']): MetricSeries => ({
  key,
  experimentId: `run-${key}`,
  experimentName: key,
  points,
})

describe('Recharts adapter without Recharts types in the product contract', () => {
  it('keeps token colors and filters non-finite values before LTTB', () => {
    const model = toRendererSeries([
      series('loss', [
        { step: 0, value: 1 },
        { step: 1, value: Number.NaN },
        { step: 2, value: 0.5 },
        { step: 3, value: Number.POSITIVE_INFINITY },
        { step: 4, value: 0.25 },
      ]),
    ], 300)

    expect(model[0].color).toBe('var(--sl-chart-series-1)')
    expect(model[0].points.map(point => point.step)).toEqual([0, 2, 4])
    expect(model[0].dataKey).toBe('series_0')
  })

  it('aligns series by step and fills every missing step with null', () => {
    const model = toRendererSeries([
      series('loss', [{ step: 0, value: 1 }, { step: 2, value: 0.5 }]),
      series('accuracy', [{ step: 1, value: 0.8 }, { step: 2, value: 0.9 }]),
    ], 300)
    const rows = toAlignedRows(model)

    expect(rows).toEqual([
      { step: 0, series_0: 1, series_1: null },
      { step: 1, series_0: null, series_1: 0.8 },
      { step: 2, series_0: 0.5, series_1: 0.9 },
    ])
  })

  it('preserves the 1,500 → 300 sampling budget and stable endpoints', () => {
    const model = toRendererSeries([
      series('loss', Array.from({ length: 1500 }, (_, step) => ({ step, value: step / 1500 }))),
    ], 300)
    expect(model[0].points).toHaveLength(300)
    expect(model[0].points[0].step).toBe(0)
    expect(model[0].points[model[0].points.length - 1]?.step).toBe(1499)
  })
})
