import { act, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { lttb } from '@swanlab/core'
import type { MetricPoint, MetricSeries } from '@swanlab/core'
import type { TickItem } from 'recharts'

import {
  describeSyncedStep,
  syncTooltipToStep,
  toAlignedRows,
  toRendererSeries,
} from './RechartsLineChart'
import { publishSyncedStep, useSyncedStep } from './chartSync'

const series = (key: string, points: MetricSeries['points']): MetricSeries => ({
  key,
  experimentId: `run-${key}`,
  experimentName: key,
  points,
})

const steps = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, index) => from + index)

const curve = (key: string, stepList: number[], value: (step: number) => number): MetricSeries =>
  series(key, stepList.map(step => ({ step, value: value(step) })))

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
    const rows = toAlignedRows(model, 300)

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

describe('common sampling coordinates', () => {
  it('draws two complete 1,500-step curves on one shared step set without false gaps', () => {
    const model = toRendererSeries([
      curve('a', steps(0, 1499), step => Math.sin(step / 17)),
      curve('b', steps(0, 1499), step => Math.sin(step / 3)),
    ], 300)
    const rows = toAlignedRows(model, 300)

    expect(rows.length).toBeGreaterThan(0)
    expect(rows.length).toBeLessThanOrEqual(300)
    expect(rows[0].step).toBe(0)
    expect(rows[rows.length - 1].step).toBe(1499)
    expect(rows.every(row => row.series_0 !== null && row.series_1 !== null)).toBe(true)
    // Row values are the raw measurements at the chosen step, never interpolated.
    const raw = new Map(model[0].rawPoints.map(point => [point.step, point.value]))
    expect(rows.every(row => row.series_0 === raw.get(row.step))).toBe(true)
  })

  it('keeps a real gap as null breaks while the complete curve stays continuous', () => {
    const model = toRendererSeries([
      curve('complete', steps(0, 1499), step => Math.cos(step / 20)),
      curve('gapped', [...steps(0, 499), ...steps(1000, 1499)], step => Math.cos(step / 20)),
    ], 300)
    const rows = toAlignedRows(model, 300)
    const missing = rows.filter(row => row.series_1 === null).map(row => row.step)

    expect(missing.length).toBeGreaterThan(0)
    expect(missing.every(step => step >= 500 && step <= 999)).toBe(true)
    expect(rows.every(row => row.series_0 !== null)).toBe(true)
    expect(rows[0].series_1).not.toBeNull()
    expect(rows[rows.length - 1].series_1).not.toBeNull()
  })

  it('keeps a single series on its own LTTB steps, identical to the SVG renderer', () => {
    const input: MetricPoint[] = steps(0, 1499).map(step => ({ step, value: Math.sin(step / 5) + step / 1500 }))
    const [model] = toRendererSeries([series('solo', input)], 300)
    const rows = toAlignedRows([model], 300)

    expect(rows.map(row => row.step)).toEqual([...new Set(lttb(input, 300).map(point => point.step))])
    expect(new Set(rows.map(row => row.step)).size).toBe(rows.length)
    expect(rows.every(row => row.series_0 !== null)).toBe(true)
  })
})

describe('step-based tooltip sync', () => {
  const ticks = (stepList: number[]): TickItem[] =>
    stepList.map((step, index) => ({ value: step, index, coordinate: index * 10 }))
  const hovered = (activeLabel: string | number | undefined) => ({
    activeTooltipIndex: undefined,
    isTooltipActive: true,
    activeIndex: undefined,
    activeLabel,
    activeDataKey: undefined,
    activeCoordinate: undefined,
  })

  it('resolves the synced training step instead of the sampled row index', () => {
    // loss rows are [0,1,2,3,4,5]; accuracy rows are [0,1,2,4,100,101] with values = array index.
    const accuracy = ticks([0, 1, 2, 4, 100, 101])
    expect(syncTooltipToStep(accuracy, hovered('4'))).toBe(3) // step 4 → accuracy 3, not row 4 (step 100)
    expect(syncTooltipToStep(ticks([0, 1, 2, 3, 4, 5]), hovered('4'))).toBe(4)
    expect(syncTooltipToStep(accuracy, hovered(100))).toBe(4)
  })

  it('falls back to the nearest sampled step, earlier one on a tie, or hides an unreadable step', () => {
    const accuracy = ticks([0, 1, 2, 4, 100, 101])
    expect(syncTooltipToStep(accuracy, hovered('5'))).toBe(3)
    expect(syncTooltipToStep(accuracy, hovered('3'))).toBe(2)
    expect(syncTooltipToStep(accuracy, hovered(undefined))).toBe(-1)
    expect(syncTooltipToStep([], hovered('4'))).toBe(-1)
  })

  it('labels a synced step without a row as an explicit nearest-step note', () => {
    const row = (step: number) => [{ payload: { step } }] as unknown as Parameters<typeof describeSyncedStep>[1]
    expect(describeSyncedStep('5', row(4), 5)).toBe('step 5 · 无数据点（最近 step 4）')
    expect(describeSyncedStep(4, row(4), 4)).toBe(4)
    expect(describeSyncedStep(7, row(7), null)).toBe(7)
    expect(describeSyncedStep('5', [], 5)).toBe('5')
  })

  it('shares the hovered step across sibling charts of one sync group only', () => {
    const loss = renderHook(() => useSyncedStep('experiment-dashboard'))
    const accuracy = renderHook(() => useSyncedStep('experiment-dashboard'))
    const other = renderHook(() => useSyncedStep('another-dashboard'))
    const unsynced = renderHook(() => useSyncedStep())
    expect(loss.result.current).toBeNull()

    act(() => publishSyncedStep('experiment-dashboard', '4'))
    expect(loss.result.current).toBe(4)
    expect(accuracy.result.current).toBe(4)
    expect(other.result.current).toBeNull()
    expect(unsynced.result.current).toBeNull()

    act(() => publishSyncedStep('experiment-dashboard', null))
    expect(loss.result.current).toBeNull()
    expect(accuracy.result.current).toBeNull()
  })

  it('reclaims the last listener, resets dynamic ids and survives repeated mounts', () => {
    const first = renderHook(({ id }) => useSyncedStep(id), { initialProps: { id: 'dynamic-a' } })
    const sibling = renderHook(() => useSyncedStep('dynamic-a'))
    act(() => publishSyncedStep('dynamic-a', '4'))
    expect(first.result.current).toBe(4)
    expect(sibling.result.current).toBe(4)

    // One unmount must not clear the sibling still using the group.
    first.unmount()
    expect(sibling.result.current).toBe(4)
    sibling.unmount()
    const remounted = renderHook(() => useSyncedStep('dynamic-a'))
    expect(remounted.result.current).toBeNull()
    remounted.unmount()

    const dynamic = renderHook(({ id }) => useSyncedStep(id), { initialProps: { id: 'dynamic-a' } })
    act(() => publishSyncedStep('dynamic-a', '3'))
    dynamic.rerender({ id: 'dynamic-b' })
    expect(dynamic.result.current).toBeNull()
    dynamic.unmount()

    // A fresh mount must not observe the step from the reclaimed id.
    const again = renderHook(() => useSyncedStep('dynamic-a'))
    expect(again.result.current).toBeNull()
    again.unmount()
  })

  it('ignores a late publish after the last unmount instead of recreating a stale group', () => {
    const chart = renderHook(() => useSyncedStep('late-callback'))
    act(() => publishSyncedStep('late-callback', '2'))
    expect(chart.result.current).toBe(2)
    chart.unmount()

    act(() => publishSyncedStep('late-callback', '5'))
    const remounted = renderHook(() => useSyncedStep('late-callback'))
    expect(remounted.result.current).toBeNull()
    act(() => publishSyncedStep('late-callback', '7'))
    expect(remounted.result.current).toBe(7)
    remounted.unmount()
  })

  it('does not allocate or expose a stale group when SSR renders without subscribing', () => {
    const id = 'server-render-without-subscription'
    function Probe() {
      const step = useSyncedStep(id)
      return <span>{step === null ? 'empty' : step}</span>
    }

    expect(renderToString(<Probe />)).toContain('empty')
    // No subscription follows SSR. A late publish must not create a value that the
    // first client mount could then read.
    act(() => publishSyncedStep(id, '4'))
    const mounted = renderHook(() => useSyncedStep(id))
    expect(mounted.result.current).toBeNull()
    act(() => publishSyncedStep(id, '5'))
    expect(mounted.result.current).toBe(5)
    mounted.unmount()
  })

})
