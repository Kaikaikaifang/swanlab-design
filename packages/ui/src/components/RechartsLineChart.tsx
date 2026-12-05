import * as React from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as RechartsRoot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MouseHandlerDataParam, SyncMethod, TickItem, TooltipPayload } from 'recharts'

import { formatMetricValue, lttb, seriesColorIndex } from '@swanlab/core'
import type { MetricPoint, MetricSeries } from '@swanlab/core'

import { publishSyncedStep, useSyncedStep } from './chartSync'
import { ChartA11ySummary } from './ChartA11ySummary'
import type { LineChartProps } from './LineChart'
import styles from './LineChart.module.css'

// ── Renderer-independent data model (no Recharts types in the public API) ──

type RendererPoint = MetricPoint & { value: number | null }

export interface RendererSeries {
  key: string
  experimentId: string
  experimentName: string
  color: string
  dataKey: string
  /** This series alone, sampled exactly like the SVG renderer; also the row set of a single-series chart. */
  points: RendererPoint[]
  /** Finite raw points: the only source of row values, so no value is ever interpolated. */
  rawPoints: MetricPoint[]
}

export interface AlignedRow {
  step: number
  [dataKey: string]: number | null
}

const SERIES_COLORS: Record<number, string> = {
  1: 'var(--sl-chart-series-1)',
  2: 'var(--sl-chart-series-2)',
  3: 'var(--sl-chart-series-3)',
  4: 'var(--sl-chart-series-4)',
  5: 'var(--sl-chart-series-5)',
  6: 'var(--sl-chart-series-6)',
  7: 'var(--sl-chart-series-7)',
  8: 'var(--sl-chart-series-8)',
}

export function toRendererSeries(series: MetricSeries[], maxPoints: number): RendererSeries[] {
  return series.map((item, index) => {
    const finitePoints = item.points.filter(point =>
      Number.isFinite(point.step) && Number.isFinite(point.value),
    )
    return {
      key: item.key,
      experimentId: item.experimentId,
      experimentName: item.experimentName,
      color: SERIES_COLORS[seriesColorIndex(index)],
      dataKey: `series_${index}`,
      points: lttb(finitePoints, maxPoints),
      rawPoints: finitePoints,
    }
  })
}

/**
 * One shared step set for every series of a chart.
 *
 * Sampling each series on its own and merging the results turns every step that only the
 * other series kept into a `null`, so two complete curves rendered as ~190 fragments each.
 * Here LTTB runs once over the step-merged raw points, each series scaled to its own value
 * range so all of them shape the choice equally. A series without a raw point at a chosen
 * step has a real gap, which stays `null`; a complete series is never broken, and no series
 * can exceed the budget. A single series keeps its own LTTB sample, so its rows equal the
 * SVG renderer's vertices.
 */
export function toCommonSteps(series: RendererSeries[], maxPoints: number): number[] {
  if (series.length === 0) return []
  // Steps are unique even if a sample repeats one (core LTTB emits the last point twice).
  if (series.length === 1) return [...new Set(series[0].points.map(point => point.step))]

  const merged: MetricPoint[] = []
  for (const item of series) {
    if (item.rawPoints.length === 0) continue
    let min = Number.POSITIVE_INFINITY
    let max = Number.NEGATIVE_INFINITY
    for (const point of item.rawPoints) {
      if (point.value < min) min = point.value
      if (point.value > max) max = point.value
    }
    const range = max - min || 1
    for (const point of item.rawPoints) {
      merged.push({ step: point.step, value: (point.value - min) / range })
    }
  }
  merged.sort((a, b) => a.step - b.step)

  const steps: number[] = []
  for (const point of lttb(merged, maxPoints)) {
    if (steps[steps.length - 1] !== point.step) steps.push(point.step)
  }
  return steps
}

/** Align every series onto the common steps; a `null` means that series has no raw point there. */
export function toAlignedRows(series: RendererSeries[], maxPoints: number): AlignedRow[] {
  const steps = toCommonSteps(series, maxPoints)
  const byStep = series.map(item => {
    const lookup = new Map<number, number>()
    for (const point of item.rawPoints) lookup.set(point.step, point.value)
    return lookup
  })
  return steps.map(step => {
    const row: AlignedRow = { step }
    series.forEach((item, index) => {
      row[item.dataKey] = byStep[index].get(step) ?? null
    })
    return row
  })
}

// ── Step-based tooltip sync ────────────────────────────────────────────────

/**
 * Recharts' default sync copies the hovered row *index* into the other charts, which is
 * only right when every chart kept the same steps. Resolve the hovered training step
 * against this chart's own rows instead: the exact step when it has one, otherwise the
 * nearest sampled step (the earlier one on a tie). `-1` hides the tooltip when the step
 * cannot be read.
 */
export function syncTooltipToStep(ticks: ReadonlyArray<TickItem>, data: MouseHandlerDataParam): number {
  const step = data.activeLabel == null || data.activeLabel === '' ? Number.NaN : Number(data.activeLabel)
  if (!Number.isFinite(step)) return -1
  let nearest = -1
  let nearestDistance = Number.POSITIVE_INFINITY
  for (let index = 0; index < ticks.length; index++) {
    const distance = Math.abs(Number(ticks[index].value) - step)
    if (distance === 0) return index
    if (distance < nearestDistance) {
      nearestDistance = distance
      nearest = index
    }
  }
  return nearest
}

/**
 * Label of a tooltip row. When another chart of the sync group hovers a step this chart has
 * no row for, name that step and the nearest one shown below it instead of passing the
 * neighbour's values off silently as the requested step.
 */
export function describeSyncedStep(
  label: React.ReactNode,
  payload: TooltipPayload,
  requestedStep: number | null,
): React.ReactNode {
  if (requestedStep === null || payload.length === 0) return label
  const rowStep = Number((payload[0]?.payload as { step?: unknown } | undefined)?.step)
  if (!Number.isFinite(rowStep) || rowStep === requestedStep) return label
  return `step ${requestedStep} · 无数据点（最近 step ${rowStep}）`
}

// ── Recharts renderer ─────────────────────────────────────────────────────

const AXIS_TICK = {
  fill: 'var(--sl-chart-axis-label)',
  fontSize: 10,
  fontFamily: 'var(--sl-font-sans)',
}

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: 'var(--sl-chart-tooltip-bg)',
  color: 'var(--sl-chart-tooltip-text)',
  border: '1px solid var(--sl-border-default)',
  borderRadius: 'var(--sl-radius-md)',
  fontFamily: 'var(--sl-font-mono)',
  fontSize: 'var(--sl-text-xs)',
  // Leave the fixed 8px inset on both sides, and wrap long experiment / metric names
  // instead of letting the tooltip exceed a narrow chart even with escape disabled.
  maxWidth: 'calc(100% - 16px)',
  whiteSpace: 'normal',
  overflowWrap: 'break-word',
}

function formatTooltipValue(value: unknown): string {
  const numeric = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(numeric) ? formatMetricValue(numeric, 3) : String(value)
}

export type RechartsLineChartProps = Omit<LineChartProps, 'renderer'>

export default function RechartsLineChart({
  series,
  height = 200,
  maxPoints = 300,
  showLegend = true,
  showGrid = true,
  syncId,
  className = '',
}: RechartsLineChartProps) {
  const model = React.useMemo(() => toRendererSeries(series, maxPoints), [series, maxPoints])
  const rows = React.useMemo(() => toAlignedRows(model, maxPoints), [model, maxPoints])
  const requestedStep = useSyncedStep(syncId)
  const syncMethod = React.useMemo<SyncMethod>(() => {
    if (!syncId) return 'index'
    return (ticks, data) => {
      // Recharts resolves the synced row before it renders the tooltip, so record the
      // requested step here as well: keyboard navigation emits sync without a mouse move.
      publishSyncedStep(syncId, data.activeLabel)
      return syncTooltipToStep(ticks, data)
    }
  }, [syncId])
  const cls = [styles.root, className].filter(Boolean).join(' ')
  const summaryId = `line-chart-summary-${React.useId()}`

  return (
    <div className={cls}>
      <ChartA11ySummary id={summaryId} series={series} />
      <ResponsiveContainer width="100%" height={height} minWidth={1} minHeight={1}>
        <RechartsRoot
          data={rows}
          syncId={syncId}
          syncMethod={syncMethod}
          onMouseMove={(state: MouseHandlerDataParam) => publishSyncedStep(syncId, state.activeLabel)}
          onMouseLeave={() => publishSyncedStep(syncId, null)}
          accessibilityLayer
          aria-label="折线图"
          aria-describedby={summaryId}
          margin={{ top: 8, right: 12, bottom: 8, left: 8 }}
        >
          {showGrid && <CartesianGrid stroke="var(--sl-border-subtle)" vertical={false} />}
          <XAxis
            dataKey="step"
            type="number"
            domain={['dataMin', 'dataMax']}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatMetricValue(value, 3)}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: 'var(--sl-chart-tooltip-text)' }}
            itemStyle={{ color: 'var(--sl-chart-tooltip-text)' }}
            cursor={{ stroke: 'var(--sl-chart-axis-label)' }}
            formatter={formatTooltipValue}
            labelFormatter={(label, payload) => describeSyncedStep(label, payload, requestedStep)}
            allowEscapeViewBox={{ x: false, y: false }}
            position={{ x: 8, y: 8 }}
          />
          {showLegend && model.length > 0 && (
            <Legend
              wrapperStyle={{
                color: 'var(--sl-text-muted)',
                fontFamily: 'var(--sl-font-sans)',
                fontSize: 'var(--sl-text-xs)',
              }}
            />
          )}
          {model.map((item) => {
            const finiteCount = item.points.filter(point => point.value !== null).length
            return (
              <Line
                key={`${item.experimentId}:${item.key}`}
                type="monotone"
                dataKey={item.dataKey}
                name={`${item.experimentName} · ${item.key}`}
                stroke={item.color}
                strokeWidth={1.5}
                dot={finiteCount === 1 ? { r: 3, fill: item.color, stroke: item.color } : false}
                activeDot={{ r: 3, fill: item.color, stroke: 'var(--sl-surface-default)' }}
                isAnimationActive={false}
                connectNulls={false}
              />
            )
          })}
        </RechartsRoot>
      </ResponsiveContainer>
    </div>
  )
}
