import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { EmptyState } from './EmptyState'

describe('EmptyState icons and variants', () => {
  it.each([
    ['no-data', '暂无数据', '此指标暂无记录的数据点。', 'lucide-chart-no-axes-column'],
    ['no-results', '没有匹配的结果', '尝试调整过滤条件以查看更多结果。', 'lucide-search'],
  ] as const)('%s uses its own decorative Lucide icon', (variant, title, description, iconClass) => {
    const { container, getByText } = render(<EmptyState variant={variant} />)
    const icon = container.querySelector('svg')
    expect(getByText(title)).toBeInTheDocument()
    expect(getByText(description)).toBeInTheDocument()
    expect(icon).toHaveClass(iconClass)
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(icon).toHaveAttribute('stroke', 'currentColor')
    expect(container.textContent).not.toContain('📊')
    expect(container.textContent).not.toContain('🔍')
  })

  it('keeps custom copy and the action while hiding the icon from assistive technology', () => {
    const { getByText, getByRole, container } = render(
      <EmptyState
        variant="no-results"
        title="没有匹配的实验"
        description="清除搜索后重试"
        action={<button type="button">清除搜索</button>}
      />,
    )
    expect(getByText('没有匹配的实验')).toBeInTheDocument()
    expect(getByText('清除搜索后重试')).toBeInTheDocument()
    expect(getByRole('button', { name: '清除搜索' })).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
