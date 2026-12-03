import { Button, toast } from '@botiverse/raft-ui'

/** A save action confirms in a real raft-ui portal: title and description share the HUD surface. */
export default function ToastHud() {
  return (
    <Button variant="default" onClick={() => toast.info('保存完成', { description: 'train/loss 已保存到服务器。' })}>
      保存
    </Button>
  )
}
