import { useState } from 'react'
import { LineChart } from '@swanlab/ui'
import { lttb } from '@swanlab/core'
import { loss1500, series } from '../fixtures'

/**
 * The same 1,500-point curve at different sampling budgets. The count under the chart is
 * what the SVG path really draws: lttb() is the only step between the data and the path.
 */
export default function SamplingBudget() {
  const [budget, setBudget] = useState(300)
  const points = lttb(loss1500, budget)
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <LineChart height={200} series={[series('train/loss', 'resnet50-baseline', loss1500)]} maxPoints={budget} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
        采样预算 maxPoints
        <input type="range" min={50} max={1500} step={50} value={budget} onChange={event => setBudget(Number(event.target.value))} style={{ flex: 1 }} />
        <span style={{ fontFamily: 'var(--sl-font-mono)', minWidth: 160 }}>
          {budget} → 实际 {points.length} 个顶点
        </span>
      </label>
    </div>
  )
}
