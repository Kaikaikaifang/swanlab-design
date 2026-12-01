import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PaginationBar } from './PaginationBar'

const buttons = () => ({
  previous: screen.getByRole('button', { name: '上一页' }),
  next: screen.getByRole('button', { name: '下一页' }),
})

describe('PaginationBar offset mode', () => {
  it('emits controlled previous/next pages and exposes range/current-page semantics', () => {
    const onPageChange = vi.fn()
    const { rerender } = render(
      <PaginationBar mode="offset" page={2} pages={7} total={137} size={20} onPageChange={onPageChange} />,
    )

    expect(screen.getByText('第 21–40 条，共 137 条')).toBeInTheDocument()
    expect(screen.getByText('第 2 / 7 页')).toHaveAttribute('aria-current', 'page')

    fireEvent.click(buttons().next)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3)

    rerender(<PaginationBar mode="offset" page={3} pages={7} total={137} size={20} onPageChange={onPageChange} />)
    fireEvent.click(buttons().previous)
    expect(onPageChange).toHaveBeenLastCalledWith(2)
    expect(onPageChange).toHaveBeenCalledTimes(2)
  })

  it('never emits current or out-of-range pages at first/last boundaries', () => {
    const onPageChange = vi.fn()
    const { rerender } = render(
      <PaginationBar mode="offset" page={1} pages={7} total={137} size={20} onPageChange={onPageChange} />,
    )
    expect(buttons().previous).toBeDisabled()
    fireEvent.click(buttons().previous)

    rerender(<PaginationBar mode="offset" page={7} pages={7} total={137} size={20} onPageChange={onPageChange} />)
    expect(buttons().next).toBeDisabled()
    fireEvent.click(buttons().next)
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it('represents pages=0 without inventing a page or enabling navigation', () => {
    render(<PaginationBar mode="offset" page={1} pages={0} total={0} size={20} onPageChange={vi.fn()} />)
    expect(screen.getByText('共 0 条')).toBeInTheDocument()
    expect(screen.queryByText(/第 .* 页/)).not.toBeInTheDocument()
    expect(buttons().previous).toBeDisabled()
    expect(buttons().next).toBeDisabled()
  })

  it('suppresses controls and exposes aria-busy while loading', () => {
    render(<PaginationBar mode="offset" page={2} pages={7} total={137} size={20} loading onPageChange={vi.fn()} />)
    expect(screen.getByRole('navigation', { name: '分页' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('正在加载分页数据')).toBeInTheDocument()
    expect(buttons().previous).toBeDisabled()
    expect(buttons().next).toBeDisabled()
  })
})

describe('PaginationBar cursor mode', () => {
  it('uses only availability flags and never invents totals or page numbers', () => {
    const onPrevious = vi.fn()
    const onNext = vi.fn()
    const { rerender } = render(
      <PaginationBar mode="cursor" hasPrevious hasNext onPrevious={onPrevious} onNext={onNext} />,
    )
    expect(screen.queryByText(/第 .* 页|共 .* 条/)).not.toBeInTheDocument()

    fireEvent.click(buttons().previous)
    fireEvent.click(buttons().next)
    expect(onPrevious).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)

    rerender(<PaginationBar mode="cursor" hasPrevious={false} hasNext={false} onPrevious={onPrevious} onNext={onNext} />)
    expect(buttons().previous).toBeDisabled()
    expect(buttons().next).toBeDisabled()
  })
})
