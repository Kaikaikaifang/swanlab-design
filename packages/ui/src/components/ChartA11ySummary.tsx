import * as React from 'react'
import type { MetricPoint, MetricSeries } from '@swanlab/core'

const SR_ONLY_STYLE: React.CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
}

/** Last raw valid measurement, by greatest step; zero remains a real value. */
export function lastValidPoint(points: MetricPoint[]): MetricPoint | null {
  let latest: MetricPoint | null = null
  for (const point of points) {
    if (!Number.isFinite(point.step) || !Number.isFinite(point.value)) continue
    if (!latest || point.step >= latest.step) latest = point
  }
  return latest
}

/** Shared by the default SVG and Recharts: same raw point and String(value) semantics. */
export function ChartA11ySummary({ id, series }: { id: string; series: MetricSeries[] }) {
  return (
    <div id={id} data-slot="line-chart-summary" style={SR_ONLY_STYLE}>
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
  )
}
