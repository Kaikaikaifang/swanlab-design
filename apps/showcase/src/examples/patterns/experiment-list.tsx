import { useEffect, useState } from 'react'
import { EmptyState, PaginationBar, SkeletonGroup, StatusBadge } from '@swanlab/ui'
import type { ExperimentStatus } from '@swanlab/core'
import { Button, InputGroup, InputGroupAddon, InputGroupInput } from '@botiverse/raft-ui'
import { CircleAlert, Search } from 'lucide-react'

const statuses: ExperimentStatus[] = ['finished', 'running', 'crashed', 'stopped']
const runs = Array.from({ length: 47 }, (_, index) => {
  const id = String(index + 1).padStart(2, '0')
  return {
    id: `run-${id}`,
    name: `exp-${id}-${['resnet', 'vit', 'swin'][index % 3]}`,
    status: statuses[index % statuses.length],
    created: `12-${String(1 + (index % 3)).padStart(2, '0')} 09:${String(index % 60).padStart(2, '0')}`,
    finished: index % 4 === 1 ? '—' : `12-${String(1 + (index % 3)).padStart(2, '0')} 14:${String(index % 60).padStart(2, '0')}`,
  }
})

type Result = { rows: typeof runs; total: number; pages: number }

/** A bounded mock of the server contract: controlled search/page, latest-wins, empty/error/retry. */
export default function ExperimentListPattern() {
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)
  const [forceError, setForceError] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [opened, setOpened] = useState('')

  useEffect(() => {
    let alive = true
    setStatus('loading')
    const timer = window.setTimeout(() => {
      if (!alive) return
      if (forceError) {
        setStatus('error')
        return
      }
      const filtered = runs.filter(run => `${run.name} ${run.id}`.toLowerCase().includes(search.toLowerCase()))
      const pages = Math.ceil(filtered.length / 10)
      const safePage = Math.min(page, Math.max(1, pages))
      setResult({ rows: filtered.slice((safePage - 1) * 10, safePage * 10), total: filtered.length, pages })
      setStatus('ready')
    }, 200)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [search, page, version, forceError])

  const updateSearch = (value: string) => {
    setDraft(value)
    setSearch(value)
    setPage(1)
    setForceError(false)
  }

  return (
    <section className="w-full max-w-[760px]" aria-busy={status === 'loading'}>
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <InputGroup size="md" className="min-w-0 flex-1">
          <InputGroupAddon align="inline-start"><Search aria-hidden /></InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="搜索实验名称或 ID"
            value={draft}
            onChange={event => updateSearch(event.target.value)}
            aria-label="搜索实验"
          />
        </InputGroup>
        <Button variant="ghost" size="sm" onClick={() => setForceError(true)}>模拟失败</Button>
      </header>
      <div className="mb-3 font-mono text-mono-meta text-foreground-hint">
        URL 状态投影：page={page} · search={search || '—'} · size=10（本地有界 mock）
      </div>

      {status === 'error' ? (
        <div className="flex flex-col items-center gap-2 rounded-container border border-line-hairline bg-layer-card px-6 py-8 text-center" role="alert">
          <CircleAlert aria-hidden className="text-[var(--sl-status-crashed-icon)]" size={24} />
          <p className="m-0 text-title font-semibold text-foreground">列表加载失败</p>
          <p className="m-0 max-w-sm text-caption text-foreground-muted">请求未完成；当前搜索与页码已保留，请重试。</p>
          <Button className="mt-2" variant="outline" size="sm" onClick={() => { setForceError(false); setVersion(value => value + 1) }}>重试</Button>
        </div>
      ) : !result ? (
        <SkeletonGroup rows={6} />
      ) : result.total === 0 ? (
        <div className="rounded-container border border-line-hairline bg-layer-card">
          <EmptyState variant="no-results" title="没有匹配的实验" description={`没有名称或 ID 含「${search}」的实验`} />
          <div className="pb-4 text-center"><Button variant="outline" size="sm" onClick={() => updateSearch('')}>清除搜索</Button></div>
        </div>
      ) : (
        <ul className="m-0 list-none divide-y divide-line-hairline rounded-container border border-line-hairline bg-layer-card p-0">
          {result.rows.map(run => (
            <li key={run.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
              <div className="min-w-0">
                <button type="button" className="max-w-full truncate text-left font-mono text-caption text-foreground hover:underline" onClick={() => setOpened(run.name)}>
                  {run.name}
                </button>
                <div className="mt-1 font-mono text-mono-meta text-foreground-hint">创建 {run.created} · 结束 {run.finished}</div>
              </div>
              <StatusBadge status={run.status} size="sm" />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3">
        <PaginationBar
          mode="offset"
          page={page}
          pages={result?.pages ?? 0}
          total={result?.total ?? 0}
          size={10}
          loading={status === 'loading'}
          disabled={status === 'error'}
          onPageChange={setPage}
        />
      </div>
      <p className="mt-2 min-h-5 text-caption text-foreground-muted" aria-live="polite">
        {opened ? `打开 ${opened}（示例保留在当前页）` : '实验名是导航入口；示例中的请求均有 200ms 延迟。'}
      </p>
    </section>
  )
}
