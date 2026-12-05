import * as React from 'react'

import type { MetricSeries, MetricPoint } from '@swanlab/core'
import { formatMetricValue, seriesColorIndex, lttb } from '@swanlab/core'

import styles from './LineChart.module.css'

const RechartsLineChart = React.lazy(() => import('./RechartsLineChart'))

// ── Types ──────────────────────────────────────────────────────────────────

export type LineChartRenderer = 'svg' | 'recharts'

export interface LineChartProps {
  series: MetricSeries[]
  /** Chart height in px @default 200 */
  height?: number
  /** Max data points per series before downsampling @default 300 */
  maxPoints?: number
  showLegend?: boolean
  showGrid?: boolean
  /** Opt-in renderer. The existing SVG stays the default during migration. */
  renderer?: LineChartRenderer
  /** Optional shared key for synchronized hover across Recharts instances. */
  syncId?: string
  className?: string
}

// ── Chart series token values (must match foundation.css) ──────────────────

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

// ── Helpers ────────────────────────────────────────────────────────────────

function buildPath(points: MetricPoint[], xScale: (v: number) => number, yScale: (v: number) => number): string {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(p.step).toFixed(2)},${yScale(p.value).toFixed(2)}`)
    .join(' ')
}

/** Last raw valid measurement, by greatest step (not by the sampled renderer budget). */
function lastValidPoint(points: MetricPoint[]): MetricPoint | null {
  let latest: MetricPoint | null = null
  for (const point of points) {
    if (!Number.isFinite(point.step) || !Number.isFinite(point.value)) continue
    if (!latest || point.step >= latest.step) latest = point
  }
  return latest
}

function niceTickCount(range: number, pixels: number): number {
  const density = Math.max(3, Math.floor(pixels / 50))
  return Math.min(density, 6)
}

function niceTicks(min: number, max: number, count: number): number[] {
  if (min === max) return [min]
  const range  = max - min
  const rough  = range / (count - 1)
  const exp    = Math.floor(Math.log10(rough))
  const frac   = rough / Math.pow(10, exp)
  const nice   = frac < 1.5 ? 1 : frac < 3 ? 2 : frac < 7 ? 5 : 10
  const step   = nice * Math.pow(10, exp)
  const start  = Math.ceil(min / step) * step
  const result: number[] = []
  for (let v = start; v <= max + step * 0.001; v += step) result.push(parseFloat(v.toPrecision(10)))
  return result
}

// ── Component ──────────────────────────────────────────────────────────────

const PAD = { top: 8, right: 12, bottom: 28, left: 44 }

export function LineChart({
  series,
  height = 200,
  maxPoints = 300,
  showLegend = true,
  showGrid = true,
  renderer = 'svg',
  syncId,
  className = '',
}: LineChartProps) {
  const svgRef  = React.useRef<SVGSVGElement>(null)
  const summaryId = `line-chart-summary-${React.useId()}`
  const [width, setWidth] = React.useState(400)

  // Measure container width
  React.useEffect(() => {
    if (!svgRef.current) return
    const obs = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w > 0) setWidth(w)
    })
    obs.observe(svgRef.current.parentElement ?? svgRef.current)
    return () => obs.disconnect()
  }, [])

  const plotW = Math.max(1, width  - PAD.left - PAD.right)
  const plotH = Math.max(1, height - PAD.top  - PAD.bottom)

  // Collect all points across series for axis range
  const allPoints = series.flatMap((s) => s.points)
  const xMin = allPoints.length ? Math.min(...allPoints.map((p) => p.step))  : 0
  const xMax = allPoints.length ? Math.max(...allPoints.map((p) => p.step))  : 1
  const yMin = allPoints.length ? Math.min(...allPoints.map((p) => p.value)) : 0
  const yMax = allPoints.length ? Math.max(...allPoints.map((p) => p.value)) : 1

  const xRange = xMax - xMin || 1
  const yRange = yMax - yMin || 1
  const yPad   = yRange * 0.08

  const xScale = (v: number) => ((v - xMin) / xRange) * plotW
  const yScale = (v: number) => plotH - ((v - (yMin - yPad)) / (yRange + 2 * yPad)) * plotH

  const xTicks = niceTicks(xMin, xMax, niceTickCount(xRange, plotW))
  const yTicks = niceTicks(yMin, yMax, niceTickCount(yRange, plotH))

  const cls = [styles.root, className].filter(Boolean).join(' ')

  if (renderer === 'recharts') {
    return (
      <React.Suspense
        fallback={(
          <div className={cls} style={{ height }} aria-busy="true">
            <span className={styles.loading}>加载图表…</span>
          </div>
        )}
      >
        <RechartsLineChart
          series={series}
          height={height}
          maxPoints={maxPoints}
          showLegend={showLegend}
          showGrid={showGrid}
          syncId={syncId}
          className={className}
        />
      </React.Suspense>
    )
  }

  return (
    <div className={cls}>
      <svg
        ref={svgRef}
        className={styles.svg}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-label="折线图"
        aria-describedby={summaryId}
        role="img"
      >
        <g transform={`translate(${PAD.left},${PAD.top})`}>
          {/* Grid lines */}
          {showGrid && yTicks.map((y) => (
            <line
              key={y}
              className={styles.gridLine}
              x1={0}
              x2={plotW}
              y1={yScale(y).toFixed(2)}
              y2={yScale(y).toFixed(2)}
            />
          ))}

          {/* Axes */}
          <line className={styles.axisLine} x1={0} x2={plotW} y1={plotH} y2={plotH} />
          <line className={styles.axisLine} x1={0} x2={0}     y1={0}     y2={plotH} />

          {/* Y-axis ticks */}
          {yTicks.map((y) => (
            <text
              key={y}
              className={styles.axisLabel}
              x={-6}
              y={yScale(y)}
              textAnchor="end"
              dominantBaseline="middle"
            >
              {formatMetricValue(y, 3)}
            </text>
          ))}

          {/* X-axis ticks */}
          {xTicks.map((x) => (
            <text
              key={x}
              className={styles.axisLabel}
              x={xScale(x)}
              y={plotH + 14}
              textAnchor="middle"
            >
              {Number.isInteger(x) ? x : x.toFixed(1)}
            </text>
          ))}

          {/* Series paths */}
          {series.map((s, i) => {
            const colorIdx = seriesColorIndex(i)
            const sampled  = lttb(s.points, maxPoints)
            const d        = buildPath(sampled, xScale, yScale)
            return (
              <path
                key={`${s.experimentId}:${s.key}`}
                d={d}
                fill="none"
                stroke={SERIES_COLORS[colorIdx]}
                strokeWidth={1.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )
          })}
        </g>
      </svg>

      <div id={summaryId} data-slot="line-chart-summary" className={styles.srOnly}>
        {series.length === 0 ? '无曲线数据' : (
          <ul>
            {series.map(s => {
              const last = lastValidPoint(s.points)
              return (
                <li key={`${s.experimentId}:${s.key}`}>
                  {s.experimentName} · {s.key}：{last
                    ? `最后有效 step ${last.step}，值 ${String(last.value)}`
                    : '无有效数据点'}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {showLegend && series.length > 0 && (
        <div className={styles.legend}>
          {series.map((s, i) => {
            const colorIdx = seriesColorIndex(i)
            return (
              <span key={`${s.experimentId}:${s.key}`} className={styles.legendItem}>
                <span
                  className={styles.legendDot}
                  style={{ backgroundColor: SERIES_COLORS[colorIdx] }}
                />
                {s.experimentName} · {s.key}
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}

LineChart.displayName = 'LineChart'
