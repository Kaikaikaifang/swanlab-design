import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { MetricSeries } from '@swanlab/core'

import { LineChart } from './LineChart'

function makeSeries(count: number, key = 'loss'): MetricSeries {
  return {
    key,
    experimentId: 'run-1',
    experimentName: 'train',
    points: Array.from({ length: count }, (_, step) => ({
      step,
      value: Math.sin(step / 20) + step / Math.max(1, count),
    })),
  }
}

const paths = (container: HTMLElement) => container.querySelectorAll('path')

describe('LineChart data and accessibility contract', () => {
  it('keeps core MetricSeries and token identities across multiple series', () => {
    const { container } = render(<LineChart series={[makeSeries(4, 'loss'), makeSeries(4, 'accuracy')]} />)

    expect(screen.getByRole('img', { name: '折线图' })).toBeInTheDocument()
    expect(screen.getByText('train · loss')).toBeInTheDocument()
    expect(screen.getByText('train · accuracy')).toBeInTheDocument()
    expect(paths(container)[0]).toHaveAttribute('stroke', 'var(--sl-chart-series-1)')
    expect(paths(container)[1]).toHaveAttribute('stroke', 'var(--sl-chart-series-2)')
  })

  it('handles empty and single-point series without NaN geometry', () => {
    const empty = render(<LineChart series={[]} />)
    expect(paths(empty.container)).toHaveLength(0)
    empty.unmount()

    const single = render(<LineChart series={[makeSeries(1)]} />)
    expect(paths(single.container)[0].getAttribute('d')).not.toContain('NaN')
  })

  it('downsamples 1,500 points per series to the renderer budget with stable endpoints', () => {
    const started = performance.now()
    const { container } = render(<LineChart series={[makeSeries(1500)]} maxPoints={300} />)
    const elapsed = performance.now() - started
    const path = paths(container)[0]
    const commands = path.getAttribute('d')?.match(/[ML]/g) ?? []

    expect(commands).toHaveLength(300)
    expect(path.getAttribute('d')).toContain('344.00')
    expect(elapsed).toBeLessThan(1000)
  })

  it('accepts the confirmed 1,500-point upper bound without changing the data API', () => {
    const { container } = render(<LineChart series={[makeSeries(1500)]} maxPoints={1500} />)
    expect(paths(container)[0].getAttribute('d')?.match(/[ML]/g)).toHaveLength(1500)
  })
})
