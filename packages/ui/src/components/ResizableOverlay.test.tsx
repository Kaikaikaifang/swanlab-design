import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ResizableOverlay } from './ResizableOverlay'

const handle = (container: HTMLElement) => container.querySelector('[title="拖拽调整大小"]') as HTMLElement
const card = (container: HTMLElement) => container.firstElementChild as HTMLElement

function mount(props: Partial<React.ComponentProps<typeof ResizableOverlay>> = {}) {
  const onResize = vi.fn()
  const view = render(
    <ResizableOverlay width={320} height={220} snapGrid={20} onResize={onResize} {...props}>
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
})
