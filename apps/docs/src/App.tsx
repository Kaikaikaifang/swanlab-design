import React, { useState } from 'react'
import { Button, StatusBadge, ChartPanel } from '@swanlab/ui'
import type { ExperimentStatus } from '@swanlab/core'
import { formatMetricValue, formatDuration, seriesColorIndex } from '@swanlab/core'

const STATUSES: ExperimentStatus[] = [
  'running', 'finished', 'crashed', 'stopped',
  'archived', 'pending', 'deleted', 'failed',
]

export default function App() {
  const [loading, setLoading] = useState(false)

  return (
    <div
      data-theme="boring"
      className="min-h-screen bg-[var(--sl-surface-default)] text-[var(--sl-text-default)] p-8 font-sans"
    >
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-[var(--sl-text-default)] mb-1">SwanLab Design System</h1>
        <p className="text-sm text-[var(--sl-text-muted)]">v0.1 — component gallery</p>
      </header>

      {/* ── Button ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Button</h2>
        <div className="flex flex-wrap gap-3 items-center">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="lg">Large</Button>
          <Button variant="primary" loading>Loading</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
      </section>

      {/* ── StatusBadge ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">StatusBadge</h2>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map(s => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {STATUSES.map(s => (
            <StatusBadge key={s} status={s} showIcon={false} />
          ))}
        </div>
      </section>

      {/* ── ChartPanel ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">ChartPanel</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ChartPanel title="train/loss" series={[]} loading={false}>
            <div className="flex items-center justify-center h-full text-xs text-[var(--sl-text-disabled)]">
              chart canvas slot
            </div>
          </ChartPanel>
          <ChartPanel title="train/accuracy" loading={true} />
          <ChartPanel title="val/f1" error="数据加载失败，请重试" />
        </div>
      </section>

      {/* ── Utilities from @swanlab/core ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">@swanlab/core utilities</h2>
        <div className="space-y-1 text-sm font-mono text-[var(--sl-text-muted)]">
          <p>formatMetricValue(0.000123) → {formatMetricValue(0.000123)}</p>
          <p>formatMetricValue(12345.6) → {formatMetricValue(12345.6)}</p>
          <p>formatDuration(3_723_000) → {formatDuration(3_723_000)}</p>
          <p>seriesColorIndex(9) → {seriesColorIndex(9)}</p>
        </div>
      </section>
    </div>
  )
}
