import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Section } from './Section'

describe('Section icon and action semantics', () => {
  it('uses a decorative Lucide Plus with currentColor and keeps the text label accessible', () => {
    const onAdd = vi.fn()
    render(
      <Section title="Metrics" onAdd={onAdd}>
        <div>Chart</div>
      </Section>,
    )

    const button = screen.getByRole('button', { name: '添加' })
    const icon = button.querySelector('svg')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(icon).toHaveClass('lucide-plus')
    expect(icon).toHaveAttribute('width', '16')
    expect(icon).toHaveAttribute('height', '16')
    expect(button.textContent).not.toContain('＋')

    fireEvent.click(button)
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it('preserves collapse state and the multi-column API', () => {
    render(
      <Section title="Metrics" collapsible defaultCollapsed columns={3}>
        <div>Chart</div>
      </Section>,
    )

    const button = screen.getByRole('button', { name: '展开' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(button)
    expect(screen.getByRole('button', { name: '折叠' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Chart')).toBeInTheDocument()
  })

  it('uses a decorative Lucide ChevronDown instead of a character chevron', () => {
    render(<Section title="Metrics" collapsible defaultCollapsed />)
    const button = screen.getByRole('button', { name: '展开' })
    const icon = button.querySelector('svg')
    expect(icon).toHaveClass('lucide-chevron-down')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(icon).toHaveAttribute('stroke', 'currentColor')
    expect(button.textContent).not.toContain('▾')
  })
})
