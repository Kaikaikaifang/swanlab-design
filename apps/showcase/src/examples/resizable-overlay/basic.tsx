import { useState } from 'react'
import { ResizableOverlay } from '@swanlab/ui'

/** Drag the southeast handle: 20px snap, clamped bounds, committed only on mouseup. */
export default function ResizableOverlayBasic() {
  const [size, setSize] = useState({ width: 320, height: 220 })

  return (
    <div className="w-full max-w-[560px] overflow-x-auto p-2">
      <ResizableOverlay
        width={320}
        height={220}
        minWidth={240}
        minHeight={160}
        maxWidth={520}
        maxHeight={360}
        snapGrid={20}
        onResize={(width, height) => setSize({ width, height })}
      >
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-container border border-dashed border-line-seam bg-layer-card">
          <span className="font-mono text-[20px] text-foreground">{size.width} × {size.height}</span>
          <span className="px-4 text-center text-caption text-foreground-muted">拖拽右下角 · 20px 网格 · mouseup 提交</span>
        </div>
      </ResizableOverlay>
    </div>
  )
}
