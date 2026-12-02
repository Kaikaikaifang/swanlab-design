import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, LayoutGrid } from 'lucide-react'
import { Badge, Button } from '@botiverse/raft-ui'

import { Markdown } from '../content/Markdown'
import { componentCategories, componentPages, homePage, pageAt, pagesIn, SECTIONS, statusLabels } from '../content/pages'
import type { ComponentStatus, DocPage, SectionId } from '../content/pages'
import { ThemeScope } from '../content/blocks/ThemeScope'
import { DocLayout, ImportLine } from './DocLayout'
import { LazyExample } from './LazyExample'

const STATUS_VARIANT: Record<ComponentStatus, 'success' | 'muted' | 'information'> = {
  adopted: 'success',
  reference: 'muted',
  experimental: 'information',
  internal: 'muted',
}

const STATUS_NOTE: Record<ComponentStatus, string> = {
  adopted: 'swanlab-web 在用',
  reference: '产品按边界改用 raft-ui 的对应物，本页用于对照',
  experimental: '需要显式开启',
  internal: '被其他组件内部使用',
}

/** A status says only a fact: whether the product uses it, keeps it for comparison, or tries it. */
export function StatusBadge({ status }: { status: ComponentStatus }) {
  return (
    <Badge appearance="soft" variant={STATUS_VARIANT[status]}>
      {statusLabels[status]}
    </Badge>
  )
}

function Related({ page }: { page: DocPage }) {
  const related = (page.related ?? []).map(slug => pageAt(slug.startsWith('/') ? slug : `/components/${slug}`)).filter((item): item is DocPage => Boolean(item))
  if (!related.length) return null
  return (
    <section className="mt-12">
      <h2 className="mb-3 text-title font-bold text-foreground">相关</h2>
      <ul className="flex flex-wrap gap-2">
        {related.map(item => (
          <li key={item.path}>
            <Link to={item.path} className="inline-flex items-center gap-2 rounded-control border border-line-seam px-3 py-1.5 text-callout text-foreground hover:bg-fill-subtle">
              {item.title}
              {item.status ? <StatusBadge status={item.status} /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function PageView({ page, eyebrow }: { page: DocPage; eyebrow: string }) {
  const meta = page.status ? (
    <div className="flex flex-wrap items-center gap-2 text-callout text-foreground-muted">
      <StatusBadge status={page.status} />
      <span>{STATUS_NOTE[page.status]}</span>
    </div>
  ) : null
  return (
    <DocLayout page={page} eyebrow={eyebrow} meta={meta}>
      {page.importLine ? <div className="mb-6"><ImportLine>{page.importLine}</ImportLine></div> : null}
      <Markdown page={page} body={page.body} />
      {page.status ? <Related page={page} /> : null}
    </DocLayout>
  )
}

/** The components index: the section's introduction, then every component grouped by category. */
export function ComponentIndexView({ page }: { page: DocPage }) {
  return (
    <DocLayout page={page} eyebrow="组件">
      <Markdown page={page} body={page.body} />
      {componentCategories.map(category => {
        const items = componentPages.filter(item => item.category === category.id)
        if (!items.length) return null
        return (
          <section key={category.id} className="mt-10">
            <h2 className="mb-3 text-title font-bold text-foreground">{category.title}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map(item => (
                <li key={item.path}>
                  <Link to={item.path} className="flex h-full flex-col gap-2 rounded-container border border-line-hairline bg-layer-canvas p-4 hover:bg-fill-subtle">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-body font-semibold text-foreground">{item.title}</span>
                      {item.status ? <StatusBadge status={item.status} /> : null}
                    </span>
                    <span className="text-callout text-foreground-muted">{item.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </DocLayout>
  )
}

export function HomeView({ page }: { page: DocPage }) {
  return (
    <DocLayout page={page} eyebrow="SwanLab Design System">
      <div className="mb-8 flex flex-wrap gap-2">
        <Button variant="primary" size="lg" nativeButton={false} render={<Link to="/components" />}>
          <LayoutGrid data-icon="inline-start" /> 浏览组件
        </Button>
        <Button variant="default" size="lg" nativeButton={false} render={<Link to="/principles/why-boring" />}>
          <BookOpen data-icon="inline-start" /> 读原则
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
      <Markdown page={page} body={page.body} />
    </DocLayout>
  )
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-[760px] px-4 pt-16 pb-24 md:px-10">
      <p className="text-footnote font-bold text-foreground-hint">404</p>
      <h1 className="mt-2 text-display font-bold text-foreground">没有这一页</h1>
      <p className="mt-3 text-body text-foreground-muted">
        地址写错了，或者页面还没有写。<Link to="/" className="font-semibold hover:underline">回到概览</Link>。
      </p>
    </div>
  )
}

/** `/principles` → the section's introduction when it has one, else its first page. */
export function SectionView({ section }: { section: SectionId }) {
  const first = pagesIn(section)[0]
  const index = pageAt(`/${section}`) ?? first
  if (!index) return <NotFound />
  if (index.slug === '') {
    return section === 'components'
      ? <ComponentIndexView page={index} />
      : <PageView page={index} eyebrow={SECTIONS.find(item => item.id === section)?.title ?? section} />
  }
  return <Navigate to={index.path} replace />
}

export function PageRoute() {
  const params = useParams()
  const section = params.section as SectionId
  const page = pageAt(`/${section}/${params.slug}`)
  if (!page) return <NotFound />
  return <PageView page={page} eyebrow={SECTIONS.find(item => item.id === section)?.title ?? section} />
}

export function HomeRoute() {
  if (!homePage) return <NotFound />
  return <HomeView page={homePage} />
}

/**
 * `index.html?embed=<example>&mode=light|dark&frame=island|phone`: one composition alone,
 * the theme on this frame's own <html>. An island frame reports its content height and
 * never scrolls; a phone frame is 375px wide and scrolls like a page.
 */
export function EmbedView({ path, mode, frame }: { path: string; mode: 'light' | 'dark'; frame: 'island' | 'phone' }) {
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', mode === 'dark' ? 'boring-dark' : 'boring')
    root.classList.toggle('dark', mode === 'dark')
    root.classList.toggle('light', mode !== 'dark')
    root.dataset.standalone = ''
    document.body.dataset.standalone = ''
  }, [mode])

  // Content height to the parent, whenever the composition or the frame's width changes.
  useEffect(() => {
    if (frame !== 'island') return
    // The content's height, not the document's: the document never reports less than the
    // frame's current height, which would pin the frame to its placeholder size.
    const report = () => {
      const height = Math.ceil(document.getElementById('root')?.getBoundingClientRect().height ?? 0)
      if (height > 0) parent.postMessage({ source: 'swanlab-showcase-embed', embed: path, mode, height }, '*')
    }
    const observer = new ResizeObserver(report)
    observer.observe(document.body)
    window.addEventListener('load', report)
    report()
    return () => {
      observer.disconnect()
      window.removeEventListener('load', report)
    }
  }, [path, mode, frame])

  return (
    <ThemeScope mode={mode} className="flex w-full flex-col items-center justify-center-safe bg-layer-canvas p-4">
      <LazyExample path={path} />
    </ThemeScope>
  )
}
