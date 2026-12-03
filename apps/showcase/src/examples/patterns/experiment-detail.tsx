import { useId, useState } from 'react'
import { ChartPanel, EmptyState, LineChart, Section, StatusBadge } from '@swanlab/ui'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@botiverse/raft-ui'
import { accuracy1500, loss1500, series } from '../fixtures'

const tabs = [
  { value: 'overview', label: '卡片' },
  { value: 'chart', label: '图表' },
  { value: 'logs', label: '日志' },
  { value: 'archive', label: '存档' },
]

/** Detail shell: URL-addressable tabs in product, with a section-scoped chart sync group. */
export default function ExperimentDetailPattern() {
  const [active, setActive] = useState('overview')
  const syncId = `showcase-detail-${useId()}`
  const loss = [series('train/loss', 'resnet50-mixup-0.2', loss1500)]
  const accuracy = [series('train/accuracy', 'resnet50-mixup-0.2', accuracy1500)]

  return (
    <div className="w-full max-w-[760px]">
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="m-0 text-[18px] font-semibold text-foreground">resnet50-mixup-0.2</h2>
        <StatusBadge status="running" />
        <span className="font-mono text-caption text-foreground-muted">运行 3,240s</span>
      </header>
      <div className="mb-3 font-mono text-mono-meta text-foreground-hint">URL 状态投影：/experiments/run-02/{active}</div>
      <Tabs value={active} onValueChange={setActive}>
        <TabsList variant="underline">
          {tabs.map(tab => <TabsTab key={tab.value} value={tab.value}>{tab.label}</TabsTab>)}
        </TabsList>
        <TabsPanel value={active}>
          {active === 'overview' ? (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
              {[['best eval/f1', '0.871'], ['current step', '1,240'], ['trainable params', '25.6M']].map(([label, value]) => (
                <div key={label} className="rounded-container border border-line-hairline bg-layer-card p-4">
                  <div className="text-caption text-foreground-muted">{label}</div>
                  <div className="mt-2 font-mono text-[22px] text-foreground">{value}</div>
                </div>
              ))}
            </div>
          ) : null}
          {active === 'chart' ? (
            <Section title="训练指标" columns={2} headerActions={<span className="font-mono text-mono-meta text-foreground-hint">2 条曲线</span>}>
              <ChartPanel title="train/loss" series={loss}><LineChart series={loss} renderer="recharts" syncId={syncId} height={180} showLegend={false} /></ChartPanel>
              <ChartPanel title="train/accuracy" series={accuracy}><LineChart series={accuracy} renderer="recharts" syncId={syncId} height={180} showLegend={false} /></ChartPanel>
            </Section>
          ) : null}
          {active === 'logs' ? (
            <pre className="max-h-64 overflow-auto rounded-container border border-line-hairline bg-layer-code p-4 font-mono text-caption text-foreground-muted">{'[12-02 08:03:12] run started\n[12-02 08:03:14] step 0 · train/loss=0.960\n[12-02 08:03:16] step 1 · train/loss=0.780\n[12-02 08:03:18] step 2 · train/loss=0.610'}</pre>
          ) : null}
          {active === 'archive' ? <EmptyState variant="no-data" title="暂无存档" description="该实验还没有打包的存档文件" /> : null}
        </TabsPanel>
      </Tabs>
    </div>
  )
}
