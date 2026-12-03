import { useEffect, useState } from 'react'
import { Code, Copy, Smartphone } from 'lucide-react'
import {
  Button,
  CodeBlock,
  CodeBlockActions,
  CodeBlockBody,
  CodeBlockHeader,
  CodeBlockPre,
  CodeBlockTitle,
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlLabel,
} from '@botiverse/raft-ui'
import { cn } from '@botiverse/raft-ui/cn'

import { useTheme } from '../../app/theme'
import { LazyExample } from '../../app/LazyExample'
import { exampleSource, hasExample } from '../examples'
import { ThemeScope } from './ThemeScope'

export type ExampleTheme = 'page' | 'light' | 'dark' | 'both'
type Mode = 'light' | 'dark'

const LABELS: Record<ExampleTheme, string> = { page: 'Page', light: 'Light', dark: 'Dark', both: 'Both' }

type RaftPorthole = {
  use(capability: 'clipboard'): Promise<{ copy(text: string): Promise<void> } | null>
}

// Raft artifacts expose `porthole` and forbid frames created by the page. Ordinary
// previews keep real iframe viewports; the artifact uses theme-scoped divs instead.
const RAFT_PORTHOLE = typeof window !== 'undefined' && 'porthole' in window
  ? (window as unknown as { porthole: RaftPorthole }).porthole
  : null
const SUPPORTS_NESTED_FRAMES = !RAFT_PORTHOLE

export type EmbedMessage = { source: 'swanlab-showcase-embed'; embed: string; mode: Mode; height: number }

/** `index.html?embed=<id>&mode=<light|dark>&frame=<island|phone>`: the composition alone, its theme on the frame's own <html>. */
export function embedUrl(path: string, mode: Mode, frame: 'island' | 'phone'): string {
  return new URL(`index.html?embed=${encodeURIComponent(path)}&mode=${mode}&frame=${frame}`, document.baseURI).href
}

/**
 * An `example` block: the composition rendered live, then its source. Page follows the
 * site's mode and renders inline. Light, Dark and Both pin the mode in a frame where the
 * host allows one; restricted artifact viewers use a local ThemeScope with the same token
 * values. Phone uses a real 375px viewport where frames are available, and degrades to a
 * 375px content mock-up (not an independent media-query viewport) where they are not.
 */
export function ExampleBlock({ path }: { path: string }) {
  const [source, setSource] = useState<string | null>(null)
  const [theme, setTheme] = useState<ExampleTheme>('page')
  const [phone, setPhone] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [copied, setCopied] = useState(false)
  const [heights, setHeights] = useState<Partial<Record<Mode, number>>>({})
  const { mode: pageMode } = useTheme()

  useEffect(() => {
    setSource(exampleSource(path))
  }, [path])

  // Island frames report their content height so the canvas has no dead space and no scrollbar.
  useEffect(() => {
    const onMessage = (event: MessageEvent<EmbedMessage>) => {
      const data = event.data
      if (data?.source !== 'swanlab-showcase-embed' || data.embed !== path) return
      setHeights(current => (current[data.mode] === data.height ? current : { ...current, [data.mode]: data.height }))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [path])

  if (!hasExample(path)) {
    return (
      <div className="my-6 rounded-container border border-dashed border-line-seam p-4 font-mono text-mono-meta text-foreground-hint">
        Missing example: {path}
      </div>
    )
  }

  const modes: Mode[] = theme === 'both' ? ['light', 'dark'] : [theme === 'page' ? pageMode : theme]
  const inline = theme === 'page' && !phone
  const frame: 'island' | 'phone' = phone ? 'phone' : 'island'

  const copy = async () => {
    if (!source) return
    try {
      if (RAFT_PORTHOLE) {
        const clipboard = await RAFT_PORTHOLE.use('clipboard')
        if (!clipboard) return
        await clipboard.copy(source)
      } else {
        if (!navigator.clipboard) return
        await navigator.clipboard.writeText(source)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <figure className="my-6 overflow-hidden rounded-container border border-line-hairline">
      <div className="flex flex-wrap items-center gap-2 border-b border-line-hairline bg-layer-canvas px-3 py-2">
        <figcaption className="mr-auto min-w-0 truncate font-mono text-mono-meta text-foreground-hint">
          {path}
        </figcaption>
        <SegmentedControl<ExampleTheme> aria-label="示例主题" value={theme} onValueChange={setTheme}>
          {(['page', 'light', 'dark', 'both'] as const).map(value => (
            <SegmentedControlItem key={value} value={value}>
              <SegmentedControlLabel>{LABELS[value]}</SegmentedControlLabel>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <Button
          variant={phone ? 'default' : 'ghost'}
          size="icon-md"
          aria-label="手机宽度"
          aria-pressed={phone}
          onClick={() => setPhone(current => !current)}
        >
          <Smartphone />
        </Button>
        <Button
          variant={showCode ? 'default' : 'ghost'}
          size="icon-md"
          aria-label="显示代码"
          aria-pressed={showCode}
          onClick={() => setShowCode(current => !current)}
        >
          <Code />
        </Button>
      </div>

      <div className={cn('grid', modes.length === 2 && 'md:grid-cols-2')}>
        {inline ? (
          <div className="relative flex min-h-40 min-w-0 items-center justify-center-safe bg-layer-canvas px-6 pt-8 pb-6">
            <LazyExample path={path} />
          </div>
        ) : (
          modes.map(mode => (
            <div
              key={`${mode}-${frame}`}
              className={cn(
                'relative flex min-h-40 min-w-0 items-center justify-center-safe bg-layer-canvas px-6 pt-8 pb-6 not-last:border-b not-last:border-line-hairline md:not-last:border-r md:not-last:border-b-0',
                phone && 'p-0',
              )}
            >
              {modes.length === 2 ? (
                <span className="absolute top-2 left-3 font-mono text-mono-meta text-foreground-hint">{mode}</span>
              ) : null}
              {SUPPORTS_NESTED_FRAMES ? (
                <iframe
                  title={`${path} · ${mode}`}
                  src={embedUrl(path, mode, frame)}
                  data-example-frame={mode}
                  className={cn(
                    'block w-full border-0 bg-layer-canvas',
                    frame === 'phone' ? 'h-[560px] max-w-[375px] rounded-container border border-line-seam' : 'overflow-hidden',
                  )}
                  style={frame === 'island' ? { height: Math.max(160, heights[mode] ?? 240) } : undefined}
                  scrolling={frame === 'island' ? 'no' : 'yes'}
                />
              ) : (
                <ThemeScope
                  mode={mode}
                  data-example-preview={mode}
                  className={cn(
                    'block w-full bg-layer-canvas text-foreground',
                    frame === 'phone'
                      ? 'max-h-[560px] min-h-40 max-w-[375px] overflow-y-auto rounded-container border border-line-seam'
                      : 'flex min-h-40 items-center justify-center-safe',
                  )}
                >
                  <LazyExample path={path} />
                </ThemeScope>
              )}
            </div>
          ))
        )}
      </div>

      {!SUPPORTS_NESTED_FRAMES && phone ? (
        <p className="border-t border-line-hairline bg-layer-canvas px-3 py-2 text-caption text-foreground-hint">
          当前查看器不支持独立视口；这里是 375px 内容宽度预览，媒体查询仍跟随页面宽度。
        </p>
      ) : null}

      {showCode && source ? (
        <CodeBlock className="rounded-none border-0 border-t border-line-hairline">
          <CodeBlockHeader>
            <CodeBlockTitle>tsx</CodeBlockTitle>
            <CodeBlockActions>
              <Button variant="ghost" size="icon-sm" aria-label="复制代码" onClick={copy}>
                <Copy />
              </Button>
              {copied ? <span className="text-caption text-foreground-hint">已复制</span> : null}
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockBody>
            <CodeBlockPre>{source}</CodeBlockPre>
          </CodeBlockBody>
        </CodeBlock>
      ) : null}
    </figure>
  )
}
