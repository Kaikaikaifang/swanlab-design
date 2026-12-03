import { useState } from 'react'
import { Tabs as LegacyTabs } from '@swanlab/ui'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@botiverse/raft-ui'

const items = [
  { value: 'overview', label: '卡片' },
  { value: 'chart', label: '图表' },
  { value: 'logs', label: '日志' },
]

/** Both are controlled; raft-ui adds roving keyboard focus and an associated TabsPanel. */
export default function TabsCompare() {
  const [legacy, setLegacy] = useState('overview')
  const [current, setCurrent] = useState('overview')

  return (
    <div className="grid w-full max-w-[760px] grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
      <section className="rounded-container border border-line-hairline bg-layer-card p-3">
        <h3 className="mb-3 font-mono text-caption text-foreground-hint">@swanlab/ui（对照）</h3>
        <LegacyTabs items={items} value={legacy} onChange={setLegacy} />
        <p className="p-3 text-caption text-foreground-muted">当前：{items.find(item => item.value === legacy)?.label}</p>
      </section>
      <section className="rounded-container border border-line-hairline bg-layer-card p-3">
        <h3 className="mb-3 font-mono text-caption text-foreground-hint">raft-ui（新代码）</h3>
        <Tabs value={current} onValueChange={setCurrent}>
          <TabsList variant="underline">
            {items.map(item => <TabsTab key={item.value} value={item.value}>{item.label}</TabsTab>)}
          </TabsList>
          <TabsPanel value={current}>
            <p className="p-3 text-caption text-foreground-muted">当前：{items.find(item => item.value === current)?.label}</p>
          </TabsPanel>
        </Tabs>
      </section>
    </div>
  )
}
