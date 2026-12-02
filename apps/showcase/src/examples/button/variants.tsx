import { Button } from '@swanlab/ui'

/** @swanlab/ui Button: the variants and sizes a Phase 1b consumer meets. */
export default function ButtonVariants() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
      <Button variant="primary">保存</Button>
      <Button variant="secondary">取消</Button>
      <Button variant="ghost">查看日志</Button>
      <Button variant="danger">删除实验</Button>
      <Button variant="secondary" size="sm">小号</Button>
      <Button variant="secondary" size="lg">大号</Button>
      <Button variant="secondary" loading>正在保存</Button>
      <Button variant="primary" disabled>不可用</Button>
    </div>
  )
}
