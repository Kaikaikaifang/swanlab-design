import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { MetricSeries } from '@swanlab/core'

import { LineChart } from './LineChart'
import { ChartA11ySummary } from './ChartA11ySummary'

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
    expect(empty.getByText('无曲线数据')).toBeInTheDocument()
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

  it('links the SVG to raw last-valid step/value summaries, including zero and empty series', () => {
    const input: MetricSeries[] = [
      {
        key: 'train/loss', experimentId: 'run-loss', experimentName: 'resnet50',
        points: [{ step: 0, value: 0.9 }, { step: 8, value: 0 }, { step: 4, value: 0.5 }],
      },
      {
        key: 'train/accuracy', experimentId: 'run-acc', experimentName: 'vit',
        points: [{ step: 0, value: 0.4 }, { step: 5, value: 0.92 }],
      },
      {
        key: 'train/empty', experimentId: 'run-empty', experimentName: 'empty-run',
        points: [{ step: Number.NaN, value: Number.NaN }],
      },
      {
        key: 'train/loss', experimentId: 'run-100', experimentName: 'scale-100',
        points: [{ step: 3, value: 100 }],
      },
      {
        key: 'train/accuracy', experimentId: 'run-120', experimentName: 'scale-120',
        points: [{ step: 6, value: 120 }],
      },
    ]
    const { container } = render(<LineChart series={input} maxPoints={2} />)
    const svg = screen.getByRole('img', { name: '折线图' })
    const id = svg.getAttribute('aria-describedby')
    expect(id).toMatch(/^line-chart-summary-/)
    const summary = document.getElementById(id!)
    expect(summary).toHaveAttribute('data-slot', 'line-chart-summary')
    // Greatest raw step wins even if the input is unsorted; zero is not treated as missing.
    expect(summary).toHaveTextContent('resnet50 · train/loss：最后有效 step 8，值 0')
    expect(summary).toHaveTextContent('vit · train/accuracy：最后有效 step 5，值 0.92')
    expect(summary).toHaveTextContent('empty-run · train/empty：无有效数据点')
    expect(summary).toHaveTextContent('scale-100 · train/loss：最后有效 step 3，值 100')
    expect(summary).toHaveTextContent('scale-120 · train/accuracy：最后有效 step 6，值 120')
  })

  it('shares the summary helper across renderers without losing 100/500 or non-finite semantics', () => {
    render(<ChartA11ySummary id="shared-chart-summary" series={[
      { key: 'train/loss', experimentId: 'run-100', experimentName: 'scale-100', points: [{ step: 3, value: 100 }] },
      { key: 'train/loss', experimentId: 'run-500', experimentName: 'scale-500', points: [{ step: 9, value: 500 }] },
      { key: 'train/accuracy', experimentId: 'run-invalid', experimentName: 'invalid-run', points: [{ step: Number.NaN, value: Number.NaN }] },
    ]} />)
    const summary = document.getElementById('shared-chart-summary')
    expect(summary).toHaveTextContent('scale-100 · train/loss：最后有效 step 3，值 100')
    expect(summary).toHaveTextContent('scale-500 · train/loss：最后有效 step 9，值 500')
    expect(summary).toHaveTextContent('invalid-run · train/accuracy：无有效数据点')
  })
})
