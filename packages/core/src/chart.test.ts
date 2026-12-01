import { describe, expect, it } from 'vitest'

import { lttb } from './chart'
import type { MetricPoint } from './index'

const points = (count: number): MetricPoint[] => Array.from({ length: count }, (_, step) => ({
  step,
  value: Math.sin(step / 20) + step / count,
}))

describe('renderer-independent LTTB', () => {
  it('returns the original points when no sampling is needed', () => {
    const input = points(20)
    expect(lttb(input, 300)).toBe(input)
  })

  it('preserves length and endpoints at the confirmed 1,500 → 300 sampling contract', () => {
    const input = points(1500)
    const sampled = lttb(input, 300)
    expect(sampled).toHaveLength(300)
    expect(sampled[0]).toEqual(input[0])
    expect(sampled[sampled.length - 1]).toEqual(input[input.length - 1])
  })
})
