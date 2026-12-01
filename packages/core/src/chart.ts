import type { MetricPoint } from './index'

/**
 * Largest-Triangle-Three-Buckets downsampling.
 *
 * The algorithm is intentionally identical to the original LineChart helper:
 * endpoint-preserving, deterministic and independent of any chart renderer.
 */
export function lttb(points: MetricPoint[], threshold: number): MetricPoint[] {
  if (points.length <= threshold) return points
  const sampled: MetricPoint[] = [points[0]]
  const every = (points.length - 2) / (threshold - 2)

  for (let i = 0; i < threshold - 2; i++) {
    const a = sampled[sampled.length - 1]
    const rangeStart = Math.floor((i + 1) * every) + 1
    const rangeEnd = Math.min(Math.floor((i + 2) * every) + 1, points.length - 1)
    const nextBucket = points.slice(
      Math.floor((i + 2) * every) + 1,
      Math.min(Math.floor((i + 3) * every) + 1, points.length - 1),
    )
    const avgX = nextBucket.reduce((sum, point) => sum + point.step, 0) / (nextBucket.length || 1)
    const avgY = nextBucket.reduce((sum, point) => sum + point.value, 0) / (nextBucket.length || 1)

    let maxArea = -1
    let maxPoint = points[rangeStart]
    for (let j = rangeStart; j < rangeEnd; j++) {
      const area = Math.abs(
        (a.step - avgX) * (points[j].value - a.value) -
        (a.step - points[j].step) * (avgY - a.value),
      )
      if (area > maxArea) { maxArea = area; maxPoint = points[j] }
    }
    sampled.push(maxPoint)
  }
  sampled.push(points[points.length - 1])
  return sampled
}
