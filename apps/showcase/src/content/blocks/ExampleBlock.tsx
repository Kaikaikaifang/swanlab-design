import { Component, useEffect, useState } from 'react'
import type { ComponentType } from 'react'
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
  Skeleton,
} from '@botiverse/raft-ui'
import { cn } from '@botiverse/raft-ui/cn'

import { useTheme } from '../../app/theme'
import { exampleSource, hasExample, loadExample } from '../examples'
import { ThemeScope } from './ThemeScope'

type ExampleTheme = 'page' | 'light' | 'dark' | 'both'

const LABELS: Record<ExampleTheme, string> = { page: 'Page', light: 'Light', dark: 'Dark', both: 'Both' }

/** A composition that throws shows a note instead of breaking the page. */
class ExampleBoundary extends Component<{ path: string; children: React.ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  override render() {
    if (!this.state.error) return this.props.children
    return (
      <p className="font-mono text-mono-meta text-foreground-hint">
        {this.props.path} could not be rendered on its own: {this.state.error.message}
      </p>
    )
  }
}

export function embedUrl(path: string, mode: 'light' | 'dark'): string {
  return new URL(`index.html?embed=${encodeURIComponent(path)}&mode=${mode}`, document.baseURI).href
}

/**
 * An `example` block: the composition rendered live, then its source. The canvas follows
 * the page's mode; Light, Dark and Both pin it; Phone loads the same composition in a
 * 375px frame so media queries see a phone.
 */
export function ExampleBlock({ path }: { path: string }) {
  const [Example, setExample] = useState<ComponentType | null>(null)
  const [source, setSource] = useState<string | null>(null)
  const [theme, setTheme] = useState<ExampleTheme>('page')
  const [phone, setPhone] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [copied, setCopied] = useState(false)
  const { mode: pageMode } = useTheme()

  useEffect(() => {
    let cancelled = false
    if (!hasExample(path)) return
    void loadExample(path).then(component => {
      if (!cancelled) setExample(() => component)
    })
    setSource(exampleSource(path))
    return () => {
      cancelled = true
    }
  }, [path])

  if (!hasExample(path)) {
    return (
      <div className="my-6 rounded-container border border-dashed border-line-seam p-4 font-mono text-mono-meta text-foreground-hint">
        Missing example: {path}
      </div>
    )
  }

  const modes: ('light' | 'dark')[] = theme === 'both' ? ['light', 'dark'] : [theme === 'page' ? pageMode : theme]

  const copy = async () => {
    if (!source) return
    await navigator.clipboard?.writeText(source)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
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
        {modes.map(mode => (
          <ThemeScope
            key={mode}
            mode={mode}
            className="relative flex min-h-40 min-w-0 items-center justify-center-safe bg-layer-canvas p-6 not-last:border-b not-last:border-line-hairline md:not-last:border-r md:not-last:border-b-0"
          >
            {modes.length === 2 ? (
              <span className="absolute top-2 left-3 font-mono text-mono-meta text-foreground-hint">{mode}</span>
            ) : null}
            {phone ? (
              <iframe
                title={`${path} at phone width`}
                src={embedUrl(path, mode)}
                className="h-[560px] w-[375px] max-w-full rounded-container border border-line-seam bg-layer-canvas"
              />
            ) : Example ? (
              <ExampleBoundary path={path}>
                <Example />
              </ExampleBoundary>
            ) : (
              <Skeleton className="h-10 w-40" />
            )}
          </ThemeScope>
        ))}
      </div>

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
