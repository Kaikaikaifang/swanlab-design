import React, { useState } from 'react'
import { Button, StatusBadge, ChartPanel, PaginationBar, Tabs, LineChart, Section } from '@swanlab/ui'
import type { ExperimentStatus, MetricSeries } from '@swanlab/core'
import { formatMetricValue, formatDuration, seriesColorIndex } from '@swanlab/core'
import { themeBoring, themeBoringDark } from '@swanlab/core/theme'

const STATUSES: ExperimentStatus[] = [
  'running', 'finished', 'crashed', 'stopped',
  'archived', 'pending', 'deleted', 'failed',
]

const DEMO_SERIES: MetricSeries[] = [{
  key: 'loss',
  experimentId: 'docs-demo',
  experimentName: 'demo',
  points: Array.from({ length: 1500 }, (_, step) => ({ step, value: Math.sin(step / 30) + step / 1500 })),
}]

const DEMO_SECOND_SERIES: MetricSeries = {
  key: 'accuracy',
  experimentId: 'docs-demo-2',
  experimentName: 'demo-2',
  points: Array.from({ length: 1500 }, (_, step) => ({ step, value: Math.cos(step / 40) + step / 1500 }))
    .filter((_, index) => index % 3 !== 0),
}

const SINGLE_SERIES: MetricSeries = {
  key: 'single',
  experimentId: 'docs-single',
  experimentName: 'single',
  points: [{ step: 0, value: 1 }],
}

// ── Chart correctness fixtures (always Recharts) ─────────────────────────────

const curve = (key: string, stepList: number[], value: (step: number) => number): MetricSeries => ({
  key,
  experimentId: 'docs-chart',
  experimentName: 'docs-chart',
  points: stepList.map(step => ({ step, value: value(step) })),
})

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index)

// Sync acceptance data: loss has every step 0–5, accuracy skips 3 and 5–99; values are array indexes.
const SYNC_LOSS: MetricSeries = curve('loss', [0, 1, 2, 3, 4, 5], step => step)
const SYNC_ACCURACY: MetricSeries = curve('accuracy', [0, 1, 2, 4, 100, 101], step => [0, 1, 2, 4, 100, 101].indexOf(step))

// Two complete curves that LTTB samples onto different steps when sampled independently.
const CONTINUOUS_SERIES: MetricSeries[] = [
  curve('sin17', range(0, 1499), step => Math.sin(step / 17)),
  curve('sin3', range(0, 1499), step => Math.sin(step / 3)),
]

// A complete curve next to one that really lacks steps 500–999.
const REAL_GAP_SERIES: MetricSeries[] = [
  curve('complete', range(0, 1499), step => Math.cos(step / 20)),
  curve('gapped', [...range(0, 499), ...range(1000, 1499)], step => Math.cos(step / 20)),
]

export default function App() {
  const [offsetPage, setOffsetPage] = useState(1)
  const [cursorPage, setCursorPage] = useState(1)
  const [demoTab, setDemoTab] = useState('overview')
  const [chartRenderer, setChartRenderer] = useState<'svg' | 'recharts'>('svg')
  const [refreshCount, setRefreshCount] = useState(0)
  const [live, setLive] = useState(false)

  React.useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setRefreshCount(count => count + 1), 200)
    return () => clearInterval(timer)
  }, [live])

  const primarySeries = React.useMemo(() => DEMO_SERIES.map(item => ({
    ...item,
    points: item.points.map(point => ({ ...point, value: point.value + refreshCount * 0.05 })),
  })), [refreshCount])
  const secondarySeries = React.useMemo(() => ({
    ...DEMO_SECOND_SERIES,
    points: DEMO_SECOND_SERIES.points.map(point => ({ ...point, value: point.value + refreshCount * 0.05 })),
  }), [refreshCount])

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

      {/* ── PaginationBar ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">PaginationBar</h2>

        <h3 className="text-sm font-semibold mb-2">Offset · controlled</h3>
        <PaginationBar
          mode="offset"
          page={offsetPage}
          pages={12}
          total={231}
          size={20}
          onPageChange={setOffsetPage}
        />

        <h3 className="text-sm font-semibold mt-6 mb-2">Cursor · controlled</h3>
        <p className="text-sm text-[var(--sl-text-muted)]">
          模拟请求序号：{cursorPage} / 5（仅用于演示 hasPrevious / hasNext）
        </p>
        <PaginationBar
          mode="cursor"
          hasPrevious={cursorPage > 1}
          hasNext={cursorPage < 5}
          onPrevious={() => setCursorPage(page => Math.max(1, page - 1))}
          onNext={() => setCursorPage(page => Math.min(5, page + 1))}
        />

        <h3 className="text-sm font-semibold mt-6 mb-2">首尾页与空结果</h3>
        <PaginationBar mode="offset" page={1} pages={8} total={160} size={20} onPageChange={() => {}} />
        <PaginationBar mode="offset" page={8} pages={8} total={160} size={20} onPageChange={() => {}} />
        <PaginationBar mode="offset" page={1} pages={0} total={0} size={20} onPageChange={() => {}} />

        <h3 className="text-sm font-semibold mt-6 mb-2">Loading</h3>
        <PaginationBar
          mode="offset"
          page={3}
          pages={8}
          total={160}
          size={20}
          loading
          onPageChange={() => {}}
        />

        <h3 className="text-sm font-semibold mt-6 mb-2">360px 窄容器</h3>
        <div
          style={{
            width: 360,
            maxWidth: '100%',
            padding: 'var(--sl-space-2)',
            border: '1px solid var(--sl-border-default)',
            borderRadius: 'var(--sl-radius-lg)',
          }}
        >
          <PaginationBar mode="offset" page={2} pages={6} total={112} size={20} onPageChange={() => {}} />
        </div>
      </section>

      {/* ── Behavior fixtures ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Behavior fixtures</h2>
        <Tabs
          items={[
            { value: 'overview', label: '概览' },
            { value: 'charts', label: '图表' },
            { value: 'logs', label: '日志' },
          ]}
          value={demoTab}
          onChange={setDemoTab}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--sl-space-2)' }}>
          <Button variant="secondary" onClick={() => setChartRenderer('svg')}>SVG</Button>
          <Button variant="secondary" onClick={() => setChartRenderer('recharts')}>Recharts</Button>
          <Button variant="secondary" onClick={() => setLive(value => !value)}>{live ? '停止刷新' : '持续刷新'}</Button>
          <span className="text-sm text-[var(--sl-text-muted)]">renderer: {chartRenderer} · 刷新次数：{refreshCount}</span>
        </div>
        <div style={{ display: 'grid', gap: 'var(--sl-space-4)', maxWidth: 900 }}>
          <div id="behavior-line-chart">
            <LineChart series={primarySeries} maxPoints={300} height={180} renderer={chartRenderer} syncId="docs-behavior-charts" />
          </div>
          <div id="behavior-line-chart-secondary">
            <LineChart series={[secondarySeries]} maxPoints={300} height={180} renderer={chartRenderer} syncId="docs-behavior-charts" />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', maxWidth: 720, gap: 'var(--sl-space-4)' }}>
          <div id="recharts-empty">
            <LineChart series={[]} height={100} renderer="recharts" syncId="docs-behavior-charts" />
          </div>
          <div id="recharts-single">
            <LineChart series={[SINGLE_SERIES]} height={100} renderer="recharts" syncId="docs-behavior-charts" />
          </div>
        </div>
        <h3 className="text-sm font-semibold mt-6 mb-2">跨图按 step 同步</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', maxWidth: 720, gap: 'var(--sl-space-4)' }}>
          <div id="recharts-sync-loss">
            <LineChart series={[SYNC_LOSS]} height={180} renderer="recharts" syncId="docs-sync-step" />
          </div>
          <div id="recharts-sync-accuracy">
            <LineChart series={[SYNC_ACCURACY]} height={180} renderer="recharts" syncId="docs-sync-step" />
          </div>
        </div>
        <h3 className="text-sm font-semibold mt-6 mb-2">共同采样坐标：完整曲线连续，真实缺口仍断</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', maxWidth: 720, gap: 'var(--sl-space-4)' }}>
          <div id="recharts-common-steps">
            <LineChart series={CONTINUOUS_SERIES} height={180} maxPoints={300} renderer="recharts" />
          </div>
          <div id="recharts-real-gap">
            <LineChart series={REAL_GAP_SERIES} height={180} maxPoints={300} renderer="recharts" />
          </div>
        </div>
        <div id="section-fixture">
          <Section title="指标分区" columns={3} collapsible onAdd={() => {}}>
            <div className="section-card" style={{ border: '1px solid var(--sl-border-default)', padding: 'var(--sl-space-3)' }}>loss</div>
            <div className="section-card" style={{ border: '1px solid var(--sl-border-default)', padding: 'var(--sl-space-3)' }}>accuracy</div>
            <div className="section-card" style={{ border: '1px solid var(--sl-border-default)', padding: 'var(--sl-space-3)' }}>f1</div>
          </Section>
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

      {/* ── Raft token compatibility ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Raft token compatibility</h2>
        <p className="text-sm text-[var(--sl-text-muted)] mb-3">
          普通选中使用中性色；黄色仅用于明确的 direct-you / agent working；信息色保持独立。
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sl-space-3)', marginBottom: 'var(--sl-space-4)' }}>
          <span
            style={{
              background: 'var(--selected)',
              color: 'var(--sl-text-inverse)',
              border: '1px solid var(--sl-border-strong)',
              padding: 'var(--sl-space-2) var(--sl-space-3)',
              fontWeight: 'var(--sl-weight-semibold)',
            }}
          >
            Selected · neutral
          </span>
          <span
            style={{
              background: 'var(--you)',
              color: 'var(--sl-interactive-primary-text)',
              border: '1px solid var(--sl-border-strong)',
              padding: 'var(--sl-space-2) var(--sl-space-3)',
              fontWeight: 'var(--sl-weight-semibold)',
            }}
          >
            You · explicit only
          </span>
          <span
            style={{
              background: 'var(--info-soft)',
              color: 'var(--info-strong)',
              border: '1px solid var(--info-muted)',
              padding: 'var(--sl-space-2) var(--sl-space-3)',
            }}
          >
            Information · semantic
          </span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <caption style={{ textAlign: 'left', color: 'var(--sl-text-muted)' }}>
            Table selected scope vs information scope（规范见 design/tokens/raft-mapping.md）
          </caption>
          <tbody>
            <tr aria-selected="true" style={{ background: 'var(--info-soft)', color: 'var(--sl-text-default)' }}>
              <td style={{ padding: 'var(--sl-space-2)' }}>选中行：局部 info-soft 变为中性色</td>
            </tr>
            <tr style={{ background: 'var(--info-soft)', color: 'var(--info-strong)' }}>
              <td style={{ padding: 'var(--sl-space-2)' }}>信息行：全局 info-soft 保留信息蓝</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* ── RN Boring theme output ── */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">RN Boring theme output</h2>
        <p className="text-sm text-[var(--sl-text-muted)] mb-3">
          themeBoring / themeBoringDark 都是完整主题，消费方不需要自行 merge；颜色已转换为 RN 可解析的 hex。
        </p>
        <div className="space-y-1 text-sm font-mono text-[var(--sl-text-muted)]">
          <p>themeBoring.color.brand["500"] → {themeBoring.color.brand["500"]}</p>
          <p>themeBoring.color.brand["600"] → {themeBoring.color.brand["600"]}</p>
          <p>themeBoring.color.accent.strong → {themeBoring.color.accent.strong}</p>
          <p>themeBoringDark.color.brand["500"] → {themeBoringDark.color.brand["500"]}</p>
          <p>themeBoringDark.color.brand["600"] → {themeBoringDark.color.brand["600"]}</p>
          <p>themeBoringDark.color.accent.strong → {themeBoringDark.color.accent.strong}</p>
        </div>
      </section>
    </div>
  )
}
