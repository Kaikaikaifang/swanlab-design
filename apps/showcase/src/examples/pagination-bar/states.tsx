import { PaginationBar } from '@swanlab/ui'

/** Loading, empty and first-page states a list request goes through. */
export default function PaginationStates() {
  return (
    <div style={{ display: 'grid', gap: 24, width: '100%', maxWidth: 560 }}>
      <div>
        <p style={{ margin: '0 0 6px', fontSize: 12, color: 'var(--sl-text-muted)' }}>请求中（loading）</p>
        <PaginationBar mode="offset" page={3} pages={8} total={160} size={20} loading onPageChange={() => {}} />
      </div>
      <div>
        <p style={{ margin: '0 0 6px', fontSize: 12, color: 'var(--sl-text-muted)' }}>空结果（pages=0）</p>
        <PaginationBar mode="offset" page={1} pages={0} total={0} size={20} onPageChange={() => {}} />
      </div>
      <div>
        <p style={{ margin: '0 0 6px', fontSize: 12, color: 'var(--sl-text-muted)' }}>最后一页</p>
        <PaginationBar mode="offset" page={8} pages={8} total={160} size={20} onPageChange={() => {}} />
      </div>
    </div>
  )
}
