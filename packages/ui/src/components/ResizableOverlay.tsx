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

export interface ResizableOverlaySize {
  width: number
  height: number
}

export type ResizableOverlayLimits = Required<
  Pick<ResizableOverlayProps, 'minWidth' | 'minHeight' | 'maxWidth' | 'maxHeight' | 'snapGrid'>
>

/**
 * What the overlay does with any pair of values, whether it came from a finished drag or
 * from `resize()`: snap to the grid first, then clamp to the bounds. One rule, shared.
 */
export function fitResizableSize(width: number, height: number, limits: ResizableOverlayLimits): ResizableOverlaySize {
  return {
    width:  clamp(snapTo(width,  limits.snapGrid), limits.minWidth,  limits.maxWidth),
    height: clamp(snapTo(height, limits.snapGrid), limits.minHeight, limits.maxHeight),
  }
}

/**
 * The no-drag way to set the size. Dragging needs a held pointer; a caller builds the
 * accessible alternative around this handle (a button that opens a small form), and the
 * result goes through the same snap, bounds and `onResize` as a drag.
 */
export interface ResizableOverlayHandle {
  /** The committed size: what a drag or resize() last saved, which a container may draw narrower. */
  getSize(): ResizableOverlaySize
  /** The size the given values become. Changes nothing. */
  fit(width: number, height: number): ResizableOverlaySize
  /**
   * Commits like a finished drag: a drag in progress is cancelled first, then the fitted
   * size is committed and `onResize` is called exactly once. Non-finite values are ignored
   * and the committed size is returned unchanged.
   */
  resize(width: number, height: number): ResizableOverlaySize
}

// ── Helpers ────────────────────────────────────────────────────────────────

function snapTo(value: number, grid: number): number {
  if (grid <= 1) return value
  return Math.round(value / grid) * grid
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

const DEFAULT_LIMITS: ResizableOverlayLimits = { minWidth: 100, minHeight: 80, maxWidth: Infinity, maxHeight: Infinity, snapGrid: 1 }

// ── Component ──────────────────────────────────────────────────────────────

export const ResizableOverlay = React.forwardRef<ResizableOverlayHandle, ResizableOverlayProps>(
  function ResizableOverlay(
    {
      width: initialWidth,
      height: initialHeight,
      minWidth  = DEFAULT_LIMITS.minWidth,
      minHeight = DEFAULT_LIMITS.minHeight,
      maxWidth  = DEFAULT_LIMITS.maxWidth,
      maxHeight = DEFAULT_LIMITS.maxHeight,
      snapGrid  = DEFAULT_LIMITS.snapGrid,
      onResize,
      className = '',
      children,
    }: ResizableOverlayProps,
    ref,
  ) {
    const [committed, setCommitted] = React.useState({ width: initialWidth, height: initialHeight })
    const [preview, setPreview]     = React.useState<{ width: number; height: number } | null>(null)
    const rootRef = React.useRef<HTMLDivElement>(null)
    const startRef = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null)
    /** Ends the active drag without committing anything: on unmount, and before a new drag starts. */
    const cancelDragRef = React.useRef<(() => void) | null>(null)

    // A drag listens on `window`. Unmounting mid-drag (a closed card, a switched route) must
    // take those listeners with it, or the mouseup that follows would commit into an unmounted
    // component and call its stale onResize.
    React.useEffect(() => () => { cancelDragRef.current?.() }, [])

    const limits = React.useMemo(
      () => ({ minWidth, minHeight, maxWidth, maxHeight, snapGrid }),
      [minWidth, minHeight, maxWidth, maxHeight, snapGrid],
    )
    const fit = React.useCallback(
      (width: number, height: number) => fitResizableSize(width, height, limits),
      [limits],
    )

    React.useImperativeHandle(ref, () => ({
      getSize: () => committed,
      fit,
      resize(width: number, height: number) {
        if (!Number.isFinite(width) || !Number.isFinite(height)) return committed
        // Whatever drag was in progress is replaced: its listeners and preview go first, so
        // it can neither preview nor commit over the size set here.
        cancelDragRef.current?.()
        setPreview(null)
        const next = fit(width, height)
        setCommitted(next)
        onResize?.(next.width, next.height)
        return next
      },
    }), [committed, fit, onResize])

    const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
      e.preventDefault()
      // A drag still in progress is replaced: its listeners and its preview go together.
      const replaced = startRef.current
      cancelDragRef.current?.()
      setPreview(null)
      // A new drag starts at the edge the user is looking at. A container may draw the card
      // narrower than the size committed here (CSS `max-width` on a narrow screen), and the
      // next drag must move from that visible edge, not jump from the saved width. While the
      // DOM still shows the replaced drag's preview, that edge is the size the replaced drag
      // started from; without a layout (not mounted, hidden) the committed size is all there is.
      const root = rootRef.current
      const drawn = replaced
        ? { w: replaced.w, h: replaced.h }
        : root && root.offsetWidth > 0 && root.offsetHeight > 0
          ? { w: root.offsetWidth, h: root.offsetHeight }
          : { w: committed.width, h: committed.height }
      startRef.current = { x: e.clientX, y: e.clientY, ...drawn }

      const resolve = (ev: MouseEvent) => {
        if (!startRef.current) return { width: committed.width, height: committed.height }
        const dw = ev.clientX - startRef.current.x
        const dh = ev.clientY - startRef.current.y
        return fit(startRef.current.w + dw, startRef.current.h + dh)
      }

      const onMove = (ev: MouseEvent) => setPreview(resolve(ev))

      const endDrag = () => {
        cancelDragRef.current = null
        startRef.current = null
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup',   onUp)
      }

      const onUp = (ev: MouseEvent) => {
        const start = startRef.current
        // A press that never moved commits what is already saved: a click on the handle must
        // not rewrite the size, and must not snap a card a container draws narrower down to
        // its visible edge (504 saved, 342 drawn -> a click stays 504; a real drag starts at 342).
        const moved = start !== null && (ev.clientX !== start.x || ev.clientY !== start.y)
        const next = moved ? resolve(ev) : committed
        setCommitted(next)
        setPreview(null)
        endDrag()
        onResize?.(next.width, next.height)
      }

      cancelDragRef.current = endDrag
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup',   onUp)
    }, [committed, fit, onResize])

    const size       = preview ?? committed
    const isDragging = preview !== null

    const rootCls = [
      styles.root,
      isDragging ? styles.dragging : '',
      className,
    ].filter(Boolean).join(' ')

    return (
      <div
        ref={rootRef}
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
  },
)
