import type { HTMLAttributes } from 'react'
import { cn } from '@botiverse/raft-ui/cn'

/**
 * A nested theme island: the same `data-theme` + light/dark class pair a product host
 * puts on <html>, on a div, so the `--sl-*` tokens and the raft-ui aliases both resolve
 * from it outward and the island can show dark on a light page (and the reverse).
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
