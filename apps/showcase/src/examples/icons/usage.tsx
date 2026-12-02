import { Plus, Activity } from 'lucide-react'
import { Button } from '@swanlab/ui'

/** Lucide icons: decorative inside a labelled button (hidden from assistive tech), semantic when they carry meaning (named), never a character standing in for an icon. */
export default function IconUsage() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 24 }}>
      <button type="button" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '0 12px', borderRadius: 6, border: '1px solid var(--sl-border-strong)', background: 'var(--sl-surface-raised)', color: 'var(--sl-text-default)', cursor: 'pointer', font: 'inherit' }}>
        <Plus aria-hidden="true" size={16} />
        添加指标
      </button>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <Activity aria-label="运行中" size={16} style={{ color: 'var(--sl-status-running-icon)' }} />
        <span style={{ fontFamily: 'var(--sl-font-mono)', fontSize: 12 }}>resnet50-mixup-0.2</span>
      </span>
      <Button variant="secondary" size="sm">字符占位</Button>
    </div>
  )
}
