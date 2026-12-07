import { useState } from 'react'
import { ResizableOverlay } from '@swanlab/ui'

/**
 * A card saved wider than its slot. CSS caps what is drawn (`max-width` on the overlay), the
 * saved size keeps the user's setting, and every new drag starts from the edge the user sees.
 */
export default function ResizableOverlayConstrained() {
  const [size, setSize] = useState({ width: 504, height: 320 })

  return (
    <div className="w-full max-w-[560px] p-2">
      <div className="mb-2 font-mono text-mono-meta text-foreground-muted" aria-live="polite">
        槽位 342px · 保存 {size.width} × {size.height}
      </div>
      <div className="w-[342px] max-w-full">
        <ResizableOverlay
          className="max-w-full"
          width={504}
          height={320}
          snapGrid={8}
          minWidth={240}
          minHeight={160}
          onResize={(width, height) => setSize({ width, height })}
        >
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-container border border-dashed border-line-seam bg-layer-card">
            <span className="font-mono text-[20px] text-foreground">{size.width} × {size.height}</span>
            <span className="px-4 text-center text-caption text-foreground-muted">
              保存的是设定值，画出来只有槽位那么宽；拖动从看得见的卡边起算
            </span>
          </div>
        </ResizableOverlay>
      </div>
    </div>
  )
}
