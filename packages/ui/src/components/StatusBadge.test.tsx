import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ExperimentStatus } from '@swanlab/core'

import { StatusBadge } from './StatusBadge'

const cases: [ExperimentStatus, string, string][] = [
  ['running', '运行中', 'lucide-play'],
  ['finished', '已完成', 'lucide-check'],
  ['crashed', '已崩溃', 'lucide-x'],
  ['stopped', '已停止', 'lucide-square'],
  ['archived', '已归档', 'lucide-archive'],
  ['pending', '等待中', 'lucide-clock-3'],
  ['deleted', '已删除', 'lucide-trash-2'],
  ['failed', '已失败', 'lucide-triangle-alert'],
]

describe('StatusBadge icons', () => {
  it.each(cases)('%s uses a decorative Lucide icon and keeps the Chinese accessible name', (status, label, iconClass) => {
    const { container, getByRole } = render(<StatusBadge status={status} />)
    const badge = getByRole('status', { name: label })
    const icon = container.querySelector('svg')
    expect(badge.textContent).toBe(label)
    expect(icon).toHaveClass(iconClass)
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(icon).toHaveAttribute('stroke', 'currentColor')
  })

  it('showIcon=false and dot-only remove the SVG without losing the status name', () => {
    const { container, getByRole, rerender } = render(<StatusBadge status="running" showIcon={false} />)
    expect(container.querySelector('svg')).toBeNull()
    expect(getByRole('status', { name: '运行中' })).toBeInTheDocument()

    rerender(<StatusBadge status="crashed" dot />)
    expect(container.querySelector('svg')).toBeNull()
    expect(getByRole('status', { name: '已崩溃' })).toBeInTheDocument()
  })
})
