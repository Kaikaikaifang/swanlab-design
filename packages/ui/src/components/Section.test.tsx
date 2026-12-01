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
})
