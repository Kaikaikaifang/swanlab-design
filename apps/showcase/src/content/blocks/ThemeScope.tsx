import type { HTMLAttributes } from 'react'
import { cn } from '@botiverse/raft-ui/cn'

/**
 * A local theme island: the same `data-theme` + light/dark class pair a product host
 * puts on <html>. Embed frames repeat it on their own root; artifact previews use this
 * scope directly, with the generated light/dark token selectors resetting the cascade.
 */
export function ThemeScope({ mode, className, style, ...props }: HTMLAttributes<HTMLDivElement> & { mode: 'light' | 'dark' }) {
  return (
    <div
      data-theme={mode === 'dark' ? 'boring-dark' : 'boring'}
      className={cn(mode, 'theme-scope', className)}
      style={{ colorScheme: mode, ...style }}
      {...props}
    />
  )
}
