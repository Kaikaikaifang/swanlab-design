import type { HTMLAttributes } from 'react'
import { cn } from '@botiverse/raft-ui/cn'

/**
 * The root of an embed frame: the same `data-theme` + light/dark class pair a product
 * host puts on <html>, repeated on the frame's root element. The frame's own <html>
 * carries the pair too (EmbedView sets it); this keeps the canvas styles together.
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
