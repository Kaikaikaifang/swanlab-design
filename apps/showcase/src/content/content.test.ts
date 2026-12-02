import { describe, expect, it } from 'vitest'

import { exampleKeys } from './examples'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pages, pageAt, routeExists, componentPages } from './pages'
import { headingsOf, slugify } from './slug'
import { resolveLink, splitSegments } from './Markdown'
import metrics from '../data/metrics.json'

/**
 * Pages the site links to but checkpoint B has not written yet. B empties this list; a
 * link to any other missing page fails here, so the site never ships a dead end.
 */
const PENDING_CHECKPOINT_B = new Set([
  '/components/status-badge',
  '/components/section',
  '/components/empty-state',
  '/components/skeleton',
  '/components/chart-panel',
  '/components/line-chart-recharts',
  '/components/resizable-overlay',
  '/charts/sync',
  '/charts/tooltip',
  '/patterns/experiment-list',
  '/patterns/narrow',
  '/patterns',
  '/cross-platform',
])

function blocks(body: string, lang: string): string[] {
  return splitSegments(body).flatMap(segment => (segment.kind === 'block' && segment.lang === lang ? [segment.payload] : []))
}

function links(body: string): string[] {
  return [...body.matchAll(/\]\(([^)\s]+)\)/g)].map(match => match[1])
}

describe('showcase content resolves', () => {
  it('has a home page, every section in order and a components index', () => {
    expect(pageAt('/')?.title).toBe('SwanLab Design System')
    expect(pageAt('/components')?.slug).toBe('')
    expect(componentPages.map(page => page.slug)).toEqual(['button', 'pagination-bar', 'line-chart'])
  })

  it('every example block names a composition that exists', () => {
    const missing = pages.flatMap(page => blocks(page.body, 'example').filter(key => !exampleKeys.includes(key)).map(key => `${page.path}: ${key}`))
    expect(missing).toEqual([])
    expect(exampleKeys.length).toBeGreaterThan(0)
  })

  it('every token block names a family that has variables', () => {
    const groups = new Set(pages.flatMap(page => blocks(page.body, 'tokens')))
    for (const group of groups) expect(group).toMatch(/^[a-z.-]+$/)
    expect(groups.has('brand')).toBe(true)
    expect(groups.has('chart.series')).toBe(true)
  })

  it('every link reaches a page, a heading, or a file that exists on disk (B pages may wait)', () => {
    const problems: string[] = []
    for (const page of pages) {
      for (const href of links(page.body)) {
        const link = resolveLink(href, page)
        if (link.kind === 'external') continue
        if (link.kind === 'file') {
          if (!existsSync(resolve(__dirname, '../../../../', link.repoPath))) problems.push(`${page.path}: missing file ${link.repoPath}`)
          continue
        }
        if (link.kind === 'route') {
          if (!routeExists(link.to)) {
            if (!PENDING_CHECKPOINT_B.has(link.to)) problems.push(`${page.path}: dead link ${href}`)
            continue
          }
        }
        if ((link.kind === 'route' || link.kind === 'anchor') && link.anchor) {
          const target = pageAt(link.kind === 'route' ? link.to : page.path)
          const ids = target?.headings.map(heading => heading.id) ?? []
          if (!ids.includes(link.anchor)) problems.push(`${page.path}: missing anchor #${link.anchor}`)
        }
      }
    }
    expect(problems).toEqual([])
  })

  it('gives headings unique ids within a page', () => {
    for (const page of pages) {
      const ids = headingsOf(page.body).map(heading => heading.id)
      expect(new Set(ids).size, page.path).toBe(ids.length)
      expect(ids.length, page.path).toBeGreaterThan(0)
    }
    expect(slugify('1,500 → 300 的契约')).toBe('1500-300-的契约')
    expect(headingsOf(pageAt('/about/testing')?.body ?? '').length).toBeGreaterThan(0)
  })

  it('states numbers that match the generated metrics', () => {
    expect(metrics.components.count).toBe(componentPages.length)
    expect(metrics.contrast.semantic.pairs).toBe(68)
    expect(metrics.contrast.chart.minimum).toBe(3)
    expect(metrics.contrast.semantic.textMinimum).toBe(4.5)
    expect(metrics.tests.unit).toBeGreaterThan(0)
  })
})
