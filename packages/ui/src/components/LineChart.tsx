import * as React from 'react'

import type { MetricSeries, MetricPoint } from '@swanlab/core'
import { formatMetricValue, seriesColorIndex, lttb } from '@swanlab/core'

import styles from './LineChart.module.css'
import { ChartA11ySummary } from './ChartA11ySummary'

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
  /** SVG only. Use the same inclusive bounds for charts that share a training step. */
  stepDomain?: readonly [number, number]
  /** SVG only. Confirmed step, or null when no step is fixed. */
  selectedStep?: number | null
  /** SVG only. Pass null to control preview with no active step. */
  previewStep?: number | null
  /** SVG only. Reports the tentative step; null clears it. */
  onPreviewStepChange?: (step: number | null) => void
  /** SVG only. Reports a step confirmed by click, tap, Enter, or Space. */
  onSelectStep?: (step: number) => void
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

function niceTickCount(pixels: number): number {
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
const MARKER_TOP = 26

export function LineChart(props: LineChartProps) {
  const {
    series, height = 200, maxPoints = 300, showLegend = true, showGrid = true,
    renderer = 'svg', syncId, className = '',
  } = props

  if (renderer === 'recharts') {
    const cls = [styles.root, className].filter(Boolean).join(' ')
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

  return <SvgLineChart {...props} />
}

function SvgLineChart({
  series,
  height = 200,
  maxPoints = 300,
  showLegend = true,
  showGrid = true,
  stepDomain,
  selectedStep,
  previewStep,
  onPreviewStepChange,
  onSelectStep,
  className = '',
}: LineChartProps) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const summaryId = `line-chart-summary-${React.useId()}`
  const [width, setWidth] = React.useState(400)
  const [localPreview, setLocalPreview] = React.useState<number | null>(null)
  const previewSource = React.useRef<'keyboard' | 'pointer' | null>(null)
  const pointerGesture = React.useRef<{ id: number; releaseStep: number | null } | null>(null)
  const preview = previewStep === undefined ? localPreview : previewStep
  const canPreview = Boolean(onPreviewStepChange || onSelectStep)
  const showStepMarker = selectedStep !== undefined || previewStep !== undefined || canPreview
  const top = showStepMarker ? MARKER_TOP : PAD.top

  React.useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const observer = new ResizeObserver(entries => {
      const measured = entries[0]?.contentRect.width
      if (measured > 0) setWidth(measured)
    })
    observer.observe(svg.parentElement ?? svg)
    return () => observer.disconnect()
  }, [])

  const [domainMin, domainMax] = stepDomain ?? []
  const hasDomain = domainMin !== undefined && domainMax !== undefined &&
    Number.isFinite(domainMin) && Number.isFinite(domainMax) && domainMin <= domainMax
  const pointsBySeries = React.useMemo(() => series.map(({ points }) =>
    points.filter(({ step, value }) =>
      Number.isFinite(step) && Number.isFinite(value) &&
      (!hasDomain || (step >= domainMin && step <= domainMax)),
    ),
  ), [series, hasDomain, domainMin, domainMax])
  const bounds = React.useMemo(() => {
    const points = pointsBySeries.flat()
    if (points.length === 0) return { first: 0, last: 1, low: 0, high: 1, empty: true }
    return {
      first: Math.min(...points.map(p => p.step)),
      last: Math.max(...points.map(p => p.step)),
      low: Math.min(...points.map(p => p.value)),
      high: Math.max(...points.map(p => p.value)),
      empty: false,
    }
  }, [pointsBySeries])

  const plotW = Math.max(1, width - PAD.left - PAD.right)
  const plotH = Math.max(1, height - top - PAD.bottom)
  const xMin = hasDomain ? domainMin : bounds.first
  const xMax = hasDomain ? domainMax : bounds.last
  const yMin = bounds.low
  const yMax = bounds.high
  const xRange = xMax - xMin
  const yRange = yMax - yMin || 1
  const yPad = yRange * 0.08
  const xScale = React.useCallback((step: number) => (step - xMin) / (xRange || 1) * plotW, [xMin, xRange, plotW])
  const yScale = React.useCallback((value: number) =>
    plotH - (value - (yMin - yPad)) / (yRange + 2 * yPad) * plotH,
  [plotH, yMin, yPad, yRange])
  const paths = React.useMemo(() => pointsBySeries.map(points => buildPath(lttb(points, maxPoints), xScale, yScale)),
    [pointsBySeries, maxPoints, xScale, yScale])

  const xTicks = niceTicks(xMin, xMax, niceTickCount(plotW))
  const yTicks = niceTicks(yMin, yMax, niceTickCount(plotH))
  const canInteract = canPreview && (hasDomain || !bounds.empty)
  const canConfirm = canInteract && Boolean(onSelectStep)
  const cls = [styles.root, className].filter(Boolean).join(' ')
  const svgClass = [styles.svg, canInteract && styles.interactive].filter(Boolean).join(' ')
  const insideDomain = (step: number | null | undefined): step is number =>
    step != null && step >= xMin && step <= xMax
  const clampStep = (step: number) => Math.max(xMin, Math.min(xMax, step))

  function changePreview(step: number | null, source: typeof previewSource.current) {
    previewSource.current = source
    if (step === preview) return
    if (previewStep === undefined) setLocalPreview(step)
    onPreviewStepChange?.(step)
  }

  function confirmStep(step: number) {
    changePreview(null, null)
    onSelectStep?.(step)
  }

  function stepAtPointer(event: React.PointerEvent<SVGRectElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const { clientX, clientY } = event
    if (rect.width <= 0 || clientX < rect.left || clientX > rect.right ||
      clientY < rect.top || clientY > rect.bottom) return null
    return clampStep(Math.round(xMin + (clientX - rect.left) / rect.width * xRange))
  }

  function startPointerGesture(event: React.PointerEvent<SVGRectElement>) {
    if (!event.isPrimary) return
    pointerGesture.current = event.button === 0 ? { id: event.pointerId, releaseStep: null } : null
  }

  function endPointerGesture(event: React.PointerEvent<SVGRectElement>) {
    const gesture = pointerGesture.current
    // Pointer events retain fractional coordinates. Click supplies the activation,
    // but its rounded coordinate can select a different step at a pixel boundary.
    if (gesture?.id === event.pointerId) gesture.releaseStep = stepAtPointer(event)
  }

  function cancelPointerGesture(event: React.PointerEvent<SVGRectElement>) {
    if (pointerGesture.current?.id !== event.pointerId) return
    pointerGesture.current = null
    if (previewSource.current === 'pointer') changePreview(null, null)
  }

  function confirmPointerGesture(event: React.MouseEvent<SVGRectElement>) {
    const gesture = pointerGesture.current
    pointerGesture.current = null
    if (!gesture || gesture.releaseStep === null || event.detail === 0) return
    // Some browsers expose a MouseEvent for click, without pointerId.
    if ('pointerId' in event.nativeEvent && event.nativeEvent.pointerId !== gesture.id) return
    confirmStep(gesture.releaseStep)
  }

  function handleKey(event: React.KeyboardEvent<SVGSVGElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = preview ?? selectedStep ?? xMax
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight': {
        const amount = event.shiftKey ? 10 : 1
        const delta = event.key === 'ArrowLeft' ? -amount : amount
        changePreview(clampStep(step + delta), 'keyboard')
        break
      }
      case 'Home':
        changePreview(xMin, 'keyboard')
        break
      case 'End':
        changePreview(xMax, 'keyboard')
        break
      case 'Enter':
      case ' ':
        if (!event.repeat) confirmStep(clampStep(step))
        break
      case 'Escape':
        if (preview === null) return
        changePreview(null, null)
        break
      default:
        return
    }
    event.preventDefault()
  }

  function renderMarker(step: number, kind: 'selected' | 'preview') {
    const x = xScale(step)
    const label = step.toLocaleString('en-US')
    const labelWidth = label.length * 7 + 14
    const labelX = Math.max(0, Math.min(width - labelWidth, PAD.left + x - labelWidth / 2)) - PAD.left
    return (
      <g data-step-marker={kind} data-step={step} aria-hidden="true">
        <line className={kind === 'selected' ? styles.selectedLine : styles.previewLine}
          x1={x} x2={x} y1={0} y2={plotH} />
        {pointsBySeries.map((points, i) => {
          const exact = points.find(point => point.step === step)
          if (!exact) return null
          const color = SERIES_COLORS[seriesColorIndex(i)]
          return (
            <circle
              key={i}
              cx={x}
              cy={yScale(exact.value)}
              r={kind === 'selected' ? 4.5 : 3.5}
              fill={kind === 'selected' ? color : 'var(--sl-surface-default)'}
              stroke={kind === 'selected' ? 'var(--sl-surface-default)' : color}
              strokeWidth={1.5}
            />
          )
        })}
        {(kind === 'selected' || !insideDomain(selectedStep)) && (
          <>
            <rect className={styles.stepPill} x={labelX} y={-22} width={labelWidth} height={18} rx={5} />
            <text className={styles.stepLabel} x={labelX + labelWidth / 2} y={-9} textAnchor="middle">
              {label}
            </text>
          </>
        )}
      </g>
    )
  }

  return (
    <div className={cls}>
      <svg
        ref={svgRef}
        className={svgClass}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-label={canConfirm
          ? `折线图 ${series.map(({ key }) => key).join('、')}，左右方向键预览，回车确认`
          : '折线图'}
        aria-describedby={summaryId}
        role={canConfirm ? 'application' : 'img'}
        tabIndex={canConfirm ? 0 : undefined}
        onKeyDown={canConfirm ? handleKey : undefined}
        onBlur={canConfirm ? () => {
          if (previewSource.current === 'keyboard') changePreview(null, null)
        } : undefined}
      >
        <g transform={`translate(${PAD.left},${top})`}>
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
          {series.map((s, i) => (
            <path
              key={`${s.experimentId}:${s.key}`}
              d={paths[i]}
              fill="none"
              stroke={SERIES_COLORS[seriesColorIndex(i)]}
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

          {insideDomain(selectedStep) && renderMarker(selectedStep, 'selected')}
          {insideDomain(preview) && preview !== selectedStep && renderMarker(preview, 'preview')}
          {canInteract && (
            <rect
              data-slot="line-chart-hit-area"
              aria-hidden="true"
              className={styles.hitArea}
              width={plotW}
              height={plotH}
              fill="transparent"
              onPointerMove={event => {
                if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
                  changePreview(stepAtPointer(event), 'pointer')
                }
              }}
              onPointerLeave={() => {
                if (previewSource.current === 'pointer') changePreview(null, null)
              }}
              onPointerDown={canConfirm ? startPointerGesture : undefined}
              onPointerUp={canConfirm ? endPointerGesture : undefined}
              onPointerCancel={canConfirm ? cancelPointerGesture : undefined}
              onClick={canConfirm ? confirmPointerGesture : undefined}
            />
          )}
        </g>
      </svg>

      <ChartA11ySummary id={summaryId} series={series} />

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
