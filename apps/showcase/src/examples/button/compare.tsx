import { Button } from '@swanlab/ui'
import { Button as RaftButton } from '@botiverse/raft-ui'

/**
 * Two button entries coexist today: @swanlab/ui (left) and raft-ui (right). The product
 * boundary says ordinary controls come from raft-ui; the @swanlab/ui Button stays for the
 * gallery and Phase 1b consumers until they migrate.
 */
export default function ButtonCompare() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '24px 40px', alignItems: 'center' }}>
      <span style={{ fontFamily: 'var(--sl-font-mono)', fontSize: 12, color: 'var(--sl-text-muted)' }}>@swanlab/ui</span>
      <span style={{ fontFamily: 'var(--sl-font-mono)', fontSize: 12, color: 'var(--sl-text-muted)' }}>@botiverse/raft-ui</span>
      <div style={{ display: 'flex', gap: 12 }}>
        <Button variant="primary">保存</Button>
        <Button variant="secondary">取消</Button>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <RaftButton variant="primary" size="md">保存</RaftButton>
        <RaftButton variant="default" size="md">取消</RaftButton>
      </div>
    </div>
  )
}
