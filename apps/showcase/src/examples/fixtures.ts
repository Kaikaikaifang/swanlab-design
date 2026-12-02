import type { MetricPoint, MetricSeries } from '@swanlab/core'

/** Deterministic metric data with the shape of real training curves. */
export const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index)

export function series(key: string, experimentName: string, points: MetricPoint[]): MetricSeries {
  return { key, experimentId: `run-${experimentName}`, experimentName, points }
}

/** train/loss for a 1,500-step run: exponential decay with noise-like wobble. */
export const loss1500: MetricPoint[] = range(0, 1499).map(step => ({
  step,
  value: Number((0.9 * Math.exp(-step / 420) + 0.08 + 0.02 * Math.sin(step / 9) + step * 0.00002).toFixed(5)),
}))

/** train/accuracy for the same run. */
export const accuracy1500: MetricPoint[] = range(0, 1499).map(step => ({
  step,
  value: Number((0.98 - 0.5 * Math.exp(-step / 380) + 0.004 * Math.sin(step / 13)).toFixed(5)),
}))

/** A second experiment's loss, logged every other step: a real gap on every odd step. */
export const lossSparse: MetricPoint[] = range(0, 749).map(i => ({ step: i * 2, value: Number((1.1 * Math.exp(-i * 2 / 500) + 0.12).toFixed(5)) }))
