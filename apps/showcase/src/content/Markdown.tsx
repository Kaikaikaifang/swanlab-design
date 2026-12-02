import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { childText, scrollToHeading, slugify } from './slug'
import { REPO_ROOT } from '../app/DocLayout'
import { routeExists, routeForRepoPath } from './pages'
import type { DocPage } from './pages'
import { ExampleBlock } from './blocks/ExampleBlock'
import { TokensBlock } from './blocks/TokensBlock'
import { ContrastBlock } from './blocks/ContrastBlock'
import { MetricsBlock } from './blocks/MetricsBlock'
import { ChangelogBlock } from './blocks/ChangelogBlock'
import { DoDont } from './blocks/DoDont'

type Segment =
  | { kind: 'prose'; text: string }
  | { kind: 'block'; lang: string; payload: string }

/** Fenced languages the site renders itself; every other fence stays a code block. */
const CUSTOM = new Set(['example', 'tokens', 'contrast', 'metrics', 'changelog', 'do', 'dont'])

export function splitSegments(body: string): Segment[] {
  const segments: Segment[] = []
  let prose = ''
  let last = 0
  for (const match of body.matchAll(/```([a-zA-Z-]*)[^\n]*\n([\s\S]*?)```/g)) {
    const [whole, lang, payload] = match
    const index = match.index ?? 0
    prose += body.slice(last, index)
    last = index + whole.length
    if (CUSTOM.has(lang)) {
      if (prose.trim()) segments.push({ kind: 'prose', text: prose })
      prose = ''
      segments.push({ kind: 'block', lang, payload: payload.trim() })
    } else {
      prose += `${whole}\n`
    }
  }
  prose += body.slice(last)
  if (prose.trim()) segments.push({ kind: 'prose', text: prose })
  // A `do` fence followed by a `dont` fence is one pair.
  const paired: Segment[] = []
  for (let index = 0; index < segments.length; index++) {
    const segment = segments[index]
    const next = segments[index + 1]
    if (segment.kind === 'block' && segment.lang === 'do' && next?.kind === 'block' && next.lang === 'dont') {
      paired.push({ kind: 'block', lang: 'dodont', payload: JSON.stringify({ do: segment.payload, dont: next.payload }) })
      index++
      continue
    }
    paired.push(segment)
  }
  return paired
}

export type ResolvedLink =
  | { kind: 'external'; href: string }
  | { kind: 'anchor'; anchor: string }
  | { kind: 'route'; to: string; anchor: string }
  | { kind: 'file'; repoPath: string }

/**
 * A markdown link. Relative links resolve against the page's own Markdown file, as they do
 * in a repository: a page the site renders becomes a route, anything else (tokens.json,
 * a component spec the site does not render) opens the file on GitHub.
 */
export function resolveLink(href: string, page: DocPage): ResolvedLink {
  const [rawPath, anchor = ''] = href.split('#')
  if (!rawPath) return { kind: 'anchor', anchor }
  if (isExternal(rawPath)) return { kind: 'external', href }
  if (rawPath.startsWith('/')) return { kind: 'route', to: rawPath.replace(/\.md$/, ''), anchor }
  const base = page.repoPath.split('/').slice(0, -1)
  for (const part of rawPath.split('/')) {
    if (part === '..') base.pop()
    else if (part !== '.' && part !== '') base.push(part)
  }
  const repoPath = base.join('/')
  const route = routeForRepoPath(repoPath)
  if (route) return { kind: 'route', to: route, anchor }
  if (repoPath.startsWith('design/showcase/')) return { kind: 'route', to: `/${repoPath.slice('design/showcase/'.length).replace(/\.md$/, '')}`, anchor }
  return { kind: 'file', repoPath }
}

function isExternal(href: string): boolean {
  return /^(https?:|mailto:)/.test(href)
}

export function Markdown({ page, body }: { page: DocPage; body: string }) {
  const segments = useMemo(() => splitSegments(body), [body])

  const components = useMemo(
    () => ({
      h2: ({ children }: { children?: React.ReactNode }) => <h2 id={slugify(childText(children))}>{children}</h2>,
      h3: ({ children }: { children?: React.ReactNode }) => <h3 id={slugify(childText(children))}>{children}</h3>,
      h4: ({ children }: { children?: React.ReactNode }) => <h4 id={slugify(childText(children))}>{children}</h4>,
      // A short block (an import line) wraps on a phone; a long one keeps its scrollbar.
      pre: ({ children }: { children?: React.ReactNode }) => {
        const text = childText(children)
        const longest = Math.max(...text.split('\n').map(line => line.length), 0)
        return <pre className={longest > 80 ? 'prose-pre-scroll' : 'prose-pre-wrap'}>{children}</pre>
      },
      table: ({ children }: { children?: React.ReactNode }) => (
        <div className="overflow-x-auto">
          <table>{children}</table>
        </div>
      ),
      a: ({ href, children }: { href?: string; children?: React.ReactNode }) => {
        if (!href) return <a>{children}</a>
        const link = resolveLink(href, page)
        if (link.kind === 'external') {
          return (
            <a href={link.href} target="_blank" rel="noreferrer">
              {children}
            </a>
          )
        }
        if (link.kind === 'file') {
          return (
            <a href={`${REPO_ROOT}${link.repoPath}`} target="_blank" rel="noreferrer" title={link.repoPath}>
              {children}
            </a>
          )
        }
        if (link.kind === 'anchor') {
          return (
            <a
              href={href}
              onClick={event => {
                event.preventDefault()
                scrollToHeading(link.anchor)
              }}
            >
              {children}
            </a>
          )
        }
        // A page the site has not written yet renders as its name with a dotted underline
        // rather than a dead link; the content test counts these down to zero.
        if (!routeExists(link.to)) {
          return (
            <span className="prose-pending" title="这一页还没有写">
              {children}
            </span>
          )
        }
        return (
          <Link to={link.to} onClick={() => { if (link.anchor) window.setTimeout(() => scrollToHeading(link.anchor), 0) }}>
            {children}
          </Link>
        )
      },
    }),
    [page.path],
  )

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.kind === 'prose') {
          return (
            <div key={index} className="prose-swanlab">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {segment.text}
              </ReactMarkdown>
            </div>
          )
        }
        switch (segment.lang) {
          case 'dodont': {
            const pair = JSON.parse(segment.payload) as { do: string; dont: string }
            return <DoDont key={index} do={pair.do} dont={pair.dont} />
          }
          case 'example':
            return <ExampleBlock key={index} path={segment.payload} />
          case 'tokens':
            return <TokensBlock key={index} group={segment.payload} />
          case 'contrast':
            return <ContrastBlock key={index} scope={segment.payload} />
          case 'metrics':
            return <MetricsBlock key={index} />
          case 'changelog':
            return <ChangelogBlock key={index} count={Number(segment.payload) || 5} />
          case 'do':
          case 'dont':
            return segment.lang === 'do' ? <DoDont key={index} do={segment.payload} dont="" /> : <DoDont key={index} do="" dont={segment.payload} />
          default:
            return null
        }
      })}
    </>
  )
}
