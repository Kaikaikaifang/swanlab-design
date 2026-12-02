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

import { formatMetricValue, lttb, seriesColorIndex } from '@swanlab/core'
import type { MetricPoint, MetricSeries } from '@swanlab/core'

import type { LineChartProps } from './LineChart'
import styles from './LineChart.module.css'

// ── Renderer-independent data model (no Recharts types in the public API) ──

type RendererPoint = MetricPoint & { value: number | null }

interface RendererSeries {
  key: string
  experimentId: string
  experimentName: string
  color: string
  dataKey: string
  points: RendererPoint[]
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
    }
  })
}

export function toAlignedRows(series: RendererSeries[]) {
  const rows = new Map<number, { step: number; values: Record<string, number | null> }>()
  for (const item of series) {
    for (const point of item.points) {
      const row = rows.get(point.step) ?? { step: point.step, values: {} }
      row.values[item.dataKey] = point.value
      rows.set(point.step, row)
    }
  }
  const dataKeys = series.map(item => item.dataKey)
  for (const { values } of rows.values()) {
    for (const dataKey of dataKeys) values[dataKey] ??= null
  }
  return [...rows.values()]
    .sort((a, b) => a.step - b.step)
    .map(({ step, values }) => ({ step, ...values }))
}

const AXIS_TICK = {
  fill: 'var(--sl-chart-axis-label)',
  fontSize: 10,
  fontFamily: 'var(--sl-font-sans)',
}

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--sl-chart-tooltip-bg)',
  color: 'var(--sl-chart-tooltip-text)',
  border: '1px solid var(--sl-border-default)',
  borderRadius: 'var(--sl-radius-md)',
  fontFamily: 'var(--sl-font-mono)',
  fontSize: 'var(--sl-text-xs)',
}

function formatTooltipValue(value: unknown): string {
  const numeric = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(numeric) ? formatMetricValue(numeric, 3) : String(value)
}

// ── Recharts renderer ─────────────────────────────────────────────────────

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
  const rows = React.useMemo(() => toAlignedRows(model), [model])
  const cls = [styles.root, className].filter(Boolean).join(' ')

  return (
    <div className={cls}>
      <ResponsiveContainer width="100%" height={height} minWidth={1} minHeight={1}>
        <RechartsRoot
          data={rows}
          syncId={syncId}
          accessibilityLayer
          aria-label="折线图"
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
