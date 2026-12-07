import { act, fireEvent, render } from '@testing-library/react'
import { createRef, type ComponentProps, type Ref } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { ResizableOverlay, type ResizableOverlayHandle } from './ResizableOverlay'

const handle = (container: HTMLElement) => container.querySelector('[title="拖拽调整大小"]') as HTMLElement
const card = (container: HTMLElement) => container.firstElementChild as HTMLElement

function mount(props: Partial<ComponentProps<typeof ResizableOverlay>> = {}, ref?: Ref<ResizableOverlayHandle>) {
  const onResize = vi.fn()
  const view = render(
    <ResizableOverlay ref={ref} width={320} height={220} snapGrid={20} onResize={onResize} {...props}>
      <div>card</div>
    </ResizableOverlay>,
  )
  return { ...view, onResize }
}

describe('ResizableOverlay drag lifecycle', () => {
  it('previews while dragging and commits once on release, snapped to the grid', () => {
    const { container, onResize } = mount()

    fireEvent.mouseDown(handle(container), { clientX: 10, clientY: 10 })
    fireEvent.mouseMove(window, { clientX: 50, clientY: 50 })
    expect(card(container)).toHaveStyle({ width: '360px', height: '260px' })
    expect(onResize).not.toHaveBeenCalled()

    fireEvent.mouseUp(window, { clientX: 50, clientY: 50 })
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize).toHaveBeenCalledWith(360, 260)
    expect(card(container)).toHaveStyle({ width: '360px', height: '260px' })
    // The listeners of the finished drag are gone: a later release commits nothing.
    fireEvent.mouseUp(window, { clientX: 90, clientY: 90 })
    expect(onResize).toHaveBeenCalledTimes(1)
  })

  it('clamps a snapped size and starts the next drag from the committed size', () => {
    const { container, onResize } = mount({ maxWidth: 340 })

    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseUp(window, { clientX: 50, clientY: 50 })
    // 320 + 50 = 370 snaps to 380 and clamps to 340; 220 + 50 = 270 snaps to 280.
    expect(onResize).toHaveBeenLastCalledWith(340, 280)

    // The next drag starts from that committed size, not from the width/height props.
    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseMove(window, { clientX: 20, clientY: 20 })
    expect(card(container)).toHaveStyle({ width: '340px', height: '300px' })
    fireEvent.mouseUp(window, { clientX: 20, clientY: 20 })
    expect(onResize).toHaveBeenLastCalledWith(340, 300)
    expect(onResize).toHaveBeenCalledTimes(2)
  })

  it('lets a new press cancel the drag still in progress, so one release commits once', () => {
    const { container, onResize } = mount()

    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseMove(window, { clientX: 40, clientY: 40 })
    expect(card(container)).toHaveStyle({ width: '360px', height: '260px' })
    // The new press replaces the old drag: its preview goes with it, so the card shows the
    // committed size again until the new drag has moved. Releasing in place must not snap
    // the card from a size the old drag was merely previewing.
    fireEvent.mouseDown(handle(container), { clientX: 10, clientY: 10 })
    expect(card(container)).toHaveStyle({ width: '320px', height: '220px' })
    fireEvent.mouseUp(window, { clientX: 10, clientY: 10 })
    expect(card(container)).toHaveStyle({ width: '320px', height: '220px' })
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize).toHaveBeenCalledWith(320, 220)

    fireEvent.mouseDown(handle(container), { clientX: 10, clientY: 10 })
    fireEvent.mouseMove(window, { clientX: 30, clientY: 30 })
    expect(card(container)).toHaveStyle({ width: '340px', height: '240px' })
    // Only the last drag's release commits; the replaced one never does.
    fireEvent.mouseUp(window, { clientX: 30, clientY: 30 })
    expect(onResize).toHaveBeenCalledTimes(2)
    expect(onResize).toHaveBeenLastCalledWith(340, 240)
  })

  it('cancels an unfinished drag when the overlay unmounts: no preview, no commit, no stale onResize', () => {
    // Reproduces the report: 320x220, snapGrid 20, press at (10,10), move to (50,50),
    // unmount the card, then the mouseup that follows.
    const { container, onResize, unmount } = mount()

    fireEvent.mouseDown(handle(container), { clientX: 10, clientY: 10 })
    fireEvent.mouseMove(window, { clientX: 50, clientY: 50 })
    unmount()

    fireEvent.mouseMove(window, { clientX: 70, clientY: 70 })
    fireEvent.mouseUp(window, { clientX: 50, clientY: 50 })
    expect(onResize).not.toHaveBeenCalled()
  })

  it('resize() commits like a finished drag: snapped, clamped, onResize exactly once', () => {
    const ref = createRef<ResizableOverlayHandle>()
    const { container, onResize } = mount({ maxWidth: 340 }, ref)

    // A value off the grid is not rejected: it becomes what the overlay would have snapped
    // a drag to. 337 -> 340 (then clamped to the 340 maximum), 251 -> 260.
    expect(ref.current?.fit(337, 251)).toEqual({ width: 340, height: 260 })
    expect(ref.current?.getSize()).toEqual({ width: 320, height: 220 })
    expect(onResize).not.toHaveBeenCalled()

    let applied: { width: number; height: number } | undefined
    act(() => { applied = ref.current?.resize(337, 251) })
    expect(applied).toEqual({ width: 340, height: 260 })
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize).toHaveBeenCalledWith(340, 260)
    expect(card(container)).toHaveStyle({ width: '340px', height: '260px' })
    expect(ref.current?.getSize()).toEqual({ width: 340, height: 260 })
  })

  it('resize() cancels a drag in progress: the mouseup that follows neither previews nor commits', () => {
    const ref = createRef<ResizableOverlayHandle>()
    const { container, onResize } = mount({}, ref)

    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseMove(window, { clientX: 40, clientY: 40 })
    expect(card(container)).toHaveStyle({ width: '360px', height: '260px' })

    act(() => { ref.current?.resize(300, 200) })
    expect(card(container)).toHaveStyle({ width: '300px', height: '200px' })
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize).toHaveBeenCalledWith(300, 200)

    fireEvent.mouseMove(window, { clientX: 60, clientY: 60 })
    expect(card(container)).toHaveStyle({ width: '300px', height: '200px' })
    fireEvent.mouseUp(window, { clientX: 60, clientY: 60 })
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(ref.current?.getSize()).toEqual({ width: 300, height: 200 })
  })

  it('resize() ignores values that are not finite numbers', () => {
    const ref = createRef<ResizableOverlayHandle>()
    const { container, onResize } = mount({}, ref)

    act(() => {
      expect(ref.current?.resize(Number.NaN, 300)).toEqual({ width: 320, height: 220 })
      expect(ref.current?.resize(300, Number.POSITIVE_INFINITY)).toEqual({ width: 320, height: 220 })
    })
    expect(onResize).not.toHaveBeenCalled()
    expect(card(container)).toHaveStyle({ width: '320px', height: '220px' })
  })

  /** A 342px slot caps what is drawn (CSS max-width on the root). jsdom has no layout, so the
   *  layout size is simulated the way a browser would report it. */
  function drawIn342Slot(container: HTMLElement) {
    const root = card(container)
    Object.defineProperty(root, 'offsetWidth', { configurable: true, get: () => Math.min(342, Number.parseFloat(root.style.width)) })
    Object.defineProperty(root, 'offsetHeight', { configurable: true, get: () => Number.parseFloat(root.style.height) })
  }

  it('starts every drag from the edge the user sees when a container draws the card narrower', () => {
    const { container, onResize } = mount({ width: 504, height: 320, snapGrid: 8 })
    drawIn342Slot(container)

    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseUp(window, { clientX: 24, clientY: 0 })
    // 342 + 24 on the 8px grid: the first drag moves from the drawn edge, not from the saved 504.
    expect(onResize).toHaveBeenLastCalledWith(368, 320)
    expect(card(container)).toHaveStyle({ width: '368px' })

    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseUp(window, { clientX: -16, clientY: 0 })
    // The card is still drawn at 342, so the second drag gives 342 - 16, not 368 - 16.
    expect(onResize).toHaveBeenLastCalledWith(328, 320)
    expect(onResize).toHaveBeenCalledTimes(2)

    // Replacing an unfinished drag still revokes its preview here as well.
    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseMove(window, { clientX: 40, clientY: 0 })
    expect(card(container)).toHaveStyle({ width: '368px' })
    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    expect(card(container)).toHaveStyle({ width: '328px' })
    fireEvent.mouseUp(window, { clientX: 0, clientY: 0 })
    expect(onResize).toHaveBeenCalledTimes(3)
    expect(onResize).toHaveBeenLastCalledWith(328, 320)
  })

  it('keeps the saved size when a replaced drag is released in place on a card drawn narrower', () => {
    const { container, onResize } = mount({ width: 504, height: 320, snapGrid: 8 })
    drawIn342Slot(container)

    // Drag right without releasing, press again on the visible handle, release where pressed.
    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseMove(window, { clientX: 24, clientY: 0 })
    expect(card(container)).toHaveStyle({ width: '368px' })
    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    expect(card(container)).toHaveStyle({ width: '504px' })
    fireEvent.mouseUp(window, { clientX: 0, clientY: 0 })
    // The click commits once and keeps 504, not the visible 342 snapped to 344.
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize).toHaveBeenCalledWith(504, 320)

    // A second drag that really moves starts from the visible edge: 342 - 16 snapped is 328.
    fireEvent.mouseDown(handle(container), { clientX: 0, clientY: 0 })
    fireEvent.mouseUp(window, { clientX: -16, clientY: 0 })
    expect(onResize).toHaveBeenLastCalledWith(328, 320)
  })

  it('a click on the handle commits the saved size unchanged, also off the grid', () => {
    const { container, onResize } = mount({ width: 321, height: 221, snapGrid: 20 })
    fireEvent.mouseDown(handle(container), { clientX: 5, clientY: 5 })
    fireEvent.mouseUp(window, { clientX: 5, clientY: 5 })
    expect(onResize).toHaveBeenCalledTimes(1)
    expect(onResize).toHaveBeenCalledWith(321, 221)
  })
})

