import * as React from 'react'

import styles from './ResizableOverlay.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

export interface ResizableOverlayProps {
  width: number
  height: number
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
  /** Snap grid size in px @default 1 (no snap) */
  snapGrid?: number
  onResize?: (width: number, height: number) => void
  className?: string
  children?: React.ReactNode
}

// ── Helpers ────────────────────────────────────────────────────────────────

function snapTo(value: number, grid: number): number {
  if (grid <= 1) return value
  return Math.round(value / grid) * grid
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

// ── Component ──────────────────────────────────────────────────────────────

export function ResizableOverlay({
  width: initialWidth,
  height: initialHeight,
  minWidth  = 100,
  minHeight = 80,
  maxWidth  = Infinity,
  maxHeight = Infinity,
  snapGrid  = 1,
  onResize,
  className = '',
  children,
}: ResizableOverlayProps) {
  const [committed, setCommitted] = React.useState({ width: initialWidth, height: initialHeight })
  const [preview, setPreview]     = React.useState<{ width: number; height: number } | null>(null)
  const startRef = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null)
  /** Ends the active drag without committing anything: on unmount, and before a new drag starts. */
  const cancelDragRef = React.useRef<(() => void) | null>(null)

  // A drag listens on `window`. Unmounting mid-drag (a closed card, a switched route) must
  // take those listeners with it, or the mouseup that follows would commit into an unmounted
  // component and call its stale onResize.
  React.useEffect(() => () => { cancelDragRef.current?.() }, [])

  const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    // A drag still in progress is replaced: its listeners and its preview go together, so the
    // card is back at the committed size before this drag shows anything.
    cancelDragRef.current?.()
    setPreview(null)
    startRef.current = { x: e.clientX, y: e.clientY, w: committed.width, h: committed.height }

    const resolve = (ev: MouseEvent) => {
      if (!startRef.current) return { width: committed.width, height: committed.height }
      const dw = ev.clientX - startRef.current.x
      const dh = ev.clientY - startRef.current.y
      return {
        width:  clamp(snapTo(startRef.current.w + dw, snapGrid), minWidth,  maxWidth),
        height: clamp(snapTo(startRef.current.h + dh, snapGrid), minHeight, maxHeight),
      }
    }

    const onMove = (ev: MouseEvent) => setPreview(resolve(ev))

    const endDrag = () => {
      cancelDragRef.current = null
      startRef.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup',   onUp)
    }

    const onUp = (ev: MouseEvent) => {
      const next = resolve(ev)
      setCommitted(next)
      setPreview(null)
      endDrag()
      onResize?.(next.width, next.height)
    }

    cancelDragRef.current = endDrag
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup',   onUp)
  }, [committed, minWidth, minHeight, maxWidth, maxHeight, snapGrid, onResize])

  const size      = preview ?? committed
  const isDragging = preview !== null

  const rootCls = [
    styles.root,
    isDragging ? styles.dragging : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div
      className={rootCls}
      style={{ width: size.width, height: size.height }}
    >
      {children}
      <div
        className={styles.handle}
        onMouseDown={handleMouseDown}
        aria-hidden="true"
        title="拖拽调整大小"
      />
    </div>
  )
}

ResizableOverlay.displayName = 'ResizableOverlay'
