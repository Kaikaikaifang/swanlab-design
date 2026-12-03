import { useState } from 'react'
import { Section } from '@swanlab/ui'

const metrics = [
  { key: 'train/loss', value: '0.238', note: '↓ 12.4% · step 1,240' },
  { key: 'train/accuracy', value: '0.891', note: '↑ 3.1% · step 1,240' },
  { key: 'eval/f1', value: '0.864', note: 'best 0.871 · step 1,180' },
]

/** A real section: collapsible, controlled card content, and an add callback that adds a card. */
export default function SectionMetrics() {
  const [extra, setExtra] = useState(0)
  const cards = [
    ...metrics,
    ...Array.from({ length: extra }, (_, index) => ({
      key: `custom/metric-${index + 1}`,
      value: '—',
      note: '新指标 · 等待首条数据',
    })),
  ]

  return (
    <div className="w-full max-w-[760px]">
      <Section
        title="训练指标"
        columns={3}
        collapsible
        onAdd={() => setExtra(count => count + 1)}
        addLabel="添加指标"
        headerActions={<span className="font-mono text-mono-meta text-foreground-hint">{cards.length} 张图</span>}
      >
        {cards.map(metric => (
          <div key={metric.key} data-metric-card className="min-w-0 rounded-container border border-line-hairline bg-layer-card p-4">
            <div className="truncate font-mono text-caption text-foreground-muted">{metric.key}</div>
            <div className="mt-3 font-mono text-[24px] leading-8 text-foreground">{metric.value}</div>
            <div className="mt-1 text-caption text-foreground-hint">{metric.note}</div>
          </div>
        ))}
      </Section>
    </div>
  )
}
