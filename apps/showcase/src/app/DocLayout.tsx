import type { ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { Button, CopyableCode, CopyableCodeAction, CopyableCodeRoot } from '@botiverse/raft-ui'

import type { DocPage } from '../content/pages'
import { GITHUB_URL } from './SiteShell'

type TocEntry = { id: string; title: string; depth: 2 | 3 }

export const REPO_ROOT = `${GITHUB_URL}/blob/main/`

function OnThisPage({ entries }: { entries: readonly TocEntry[] }) {
  if (entries.length < 2) return null
  return (
    <nav aria-label="本页目录" className="sticky top-10 hidden w-48 shrink-0 self-start xl:block">
      <p className="mb-2 text-footnote font-bold text-foreground-hint">本页目录</p>
      <ul className="flex flex-col gap-1.5 border-l border-line-hairline pl-3">
        {entries.map(entry => (
          <li key={entry.id} className={entry.depth === 3 ? 'pl-3' : undefined}>
            <a
              href={`#${entry.id}`}
              className="text-callout text-foreground-muted hover:text-foreground"
              onClick={event => {
                event.preventDefault()
                document.getElementById(entry.id)?.scrollIntoView({ block: 'start' })
              }}
            >
              {entry.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Every page: the header (eyebrow, title, summary, the meta a component adds — status,
 * import line), then the body, with "On this page" from 1280 up. "View source" opens the
 * Markdown the page renders from, so a reader can check what the site says against it.
 */
export function DocLayout({ page, eyebrow, meta, children }: { page: DocPage; eyebrow: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[1120px] gap-12 px-4 pt-8 pb-24 md:px-10 md:pt-10">
      <article className="min-w-0 max-w-[760px] flex-1">
        <header className="mb-8 flex flex-col gap-3 border-b border-line-hairline pb-6">
          <p className="text-footnote font-bold text-foreground-hint">{eyebrow}</p>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-display font-bold text-foreground">{page.title}</h1>
            <Button variant="ghost" size="icon-sm" aria-label="查看页面源码" nativeButton={false} render={<a href={`${REPO_ROOT}${page.source.replace(/^\.\.\/\.\.\/\.\.\//, '')}`} target="_blank" rel="noreferrer" />}>
              <ExternalLink />
            </Button>
          </div>
          {page.summary ? <p className="text-body text-foreground-muted">{page.summary}</p> : null}
          {meta}
        </header>
        {children}
      </article>
      <OnThisPage entries={page.headings} />
    </div>
  )
}

export function ImportLine({ children }: { children: string }) {
  return (
    <CopyableCodeRoot size="sm" className="self-start">
      <CopyableCode>{children}</CopyableCode>
      <CopyableCodeAction aria-label="复制 import" />
    </CopyableCodeRoot>
  )
}
