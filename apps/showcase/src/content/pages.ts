/**
 * The page registry. A section is a folder of Markdown under design/showcase; the
 * sidebar, the section routes and "On this page" all follow the order here, so adding
 * a page is adding a file. Numbers and examples are never typed into a page: they come
 * from scripts (metrics.json) and from compositions (src/examples).
 */
import { parseFrontMatter, list, text } from './frontMatter'
import { headingsOf } from './slug'

export type SectionId = 'principles' | 'foundations' | 'components' | 'charts' | 'patterns' | 'cross-platform' | 'about'

export interface Section {
  id: SectionId
  title: string
  /** One line under the section name in the sidebar's index page. */
  summary: string
}

export const SECTIONS: Section[] = [
  { id: 'principles', title: '原则', summary: '为什么长这样：Boring Gray、数据规模、与 raft-ui 的边界' },
  { id: 'foundations', title: '基础', summary: '颜色、字体、间距、表面、主题与 token 流水线' },
  { id: 'components', title: '组件', summary: 'SwanLab 自建的组件：用途、取舍、live 示例与规则' },
  { id: 'charts', title: '图表', summary: '采样、跨图同步、tooltip 边界与渲染器决策' },
  { id: 'patterns', title: '模式', summary: '实验列表、实验详情、窄屏收敛' },
  { id: 'cross-platform', title: '跨端', summary: 'RN 主题输出与三端分工' },
  { id: 'about', title: '关于', summary: '决策记录、验证与测试' },
]

export type ComponentStatus = 'adopted' | 'reference' | 'experimental' | 'internal'

export interface DocPage {
  /** `''` is the home page. */
  section: SectionId | ''
  slug: string
  path: string
  title: string
  summary: string
  order: number
  body: string
  status?: ComponentStatus
  category?: string
  related?: string[]
  /** The copyable import line a component page shows under its status. */
  importLine?: string
  /** Where the Markdown lives, for "View source". */
  source: string
  /** The same file as a repository path (`design/showcase/components/button.md`). */
  repoPath: string
  headings: ReturnType<typeof headingsOf>
}

const raw = import.meta.glob<string>('../../../../design/showcase/**/*.md', { query: '?raw', import: 'default', eager: true })
const decisions = import.meta.glob<string>('../../../../design/decisions/*.md', { query: '?raw', import: 'default', eager: true })
const testing = import.meta.glob<string>('../../../../docs/*.md', { query: '?raw', import: 'default', eager: true })

const sectionIds = new Set<string>(SECTIONS.map(section => section.id))

function fromMarkdown(source: string, rawText: string, fallback: { section: SectionId | ''; slug: string; order: number }): DocPage | null {
  const { meta, body } = parseFrontMatter(rawText)
  const firstHeading = body.match(/^#\s+(.+)$/m)?.[1]?.trim()
  const title = text(meta, 'title') ?? firstHeading
  if (!title) return null
  // The layout renders the title, so a leading `# Title` line would say it twice.
  const content = body.replace(/^#\s+.+\n+/, '')
  const firstParagraph = content.split('\n').find(line => line.trim() && !line.startsWith('#'))?.trim() ?? ''
  const slug = text(meta, 'slug') ?? fallback.slug
  return {
    section: fallback.section,
    slug,
    path: fallback.section ? (slug ? `/${fallback.section}/${slug}` : `/${fallback.section}`) : '/',
    title,
    summary: text(meta, 'summary') ?? firstParagraph,
    order: Number(text(meta, 'order') ?? fallback.order),
    body: content,
    status: text(meta, 'status') as ComponentStatus | undefined,
    category: text(meta, 'category'),
    related: list(meta, 'related'),
    importLine: text(meta, 'import'),
    source,
    repoPath: source.replace(/^(\.\.\/)+/, ''),
    headings: headingsOf(body),
  }
}

/** design/showcase/README.md is home; <section>/<page>.md a page; a section's README.md its index. */
function showcasePages(): DocPage[] {
  const result: DocPage[] = []
  for (const [path, rawText] of Object.entries(raw)) {
    const rel = path.split('/design/showcase/')[1]
    const parts = rel.split('/')
    const section = parts.length === 1 ? '' : parts[0]
    // Only README.md sits at the root: changelog.md is data for the home page's block.
    if (parts.length === 1 && parts[0] !== 'README.md') continue
    if (section !== '' && !sectionIds.has(section)) continue
    const slug = parts.length === 1 ? '' : parts[1] === 'README.md' ? '' : parts[1].replace(/\.md$/, '')
    const order = Number(parseFrontMatter(rawText).meta.order ?? (slug === '' ? -1 : 100))
    const page = fromMarkdown(path, rawText, { section: section as SectionId | '', slug, order })
    if (page) result.push(page)
  }
  return result
}

/** Pages the site renders from documents that live outside design/showcase. */
function externalPages(section: SectionId, glob: Record<string, string>, slugOf: (file: string) => string): DocPage[] {
  const result: DocPage[] = []
  for (const [path, rawText] of Object.entries(glob)) {
    const file = path.split('/').at(-1) ?? path
    const page = fromMarkdown(path, rawText, { section, slug: slugOf(file), order: 100 })
    if (page) result.push(page)
  }
  return result
}

const all: DocPage[] = [
  ...showcasePages(),
  ...externalPages('about', decisions, file => file.replace(/\.md$/, '')),
  ...externalPages('about', testing, () => 'testing'),
]

function byOrder(a: DocPage, b: DocPage): number {
  return a.order - b.order || a.title.localeCompare(b.title)
}

export const pages: DocPage[] = [...all].sort(byOrder)

const pageByRepoPath = new Map(pages.map(page => [page.repoPath.replace(/\.md$/, ''), page.path]))

/** The page that renders a repository Markdown file, if the site has one. */
export function routeForRepoPath(repoPath: string): string | undefined {
  return pageByRepoPath.get(repoPath.replace(/\.md$/, ''))
}

export function pageAt(path: string): DocPage | undefined {
  const normalized = path.replace(/\/+$/, '') || '/'
  return pages.find(page => page.path === normalized)
}

export function pagesIn(section: SectionId | ''): DocPage[] {
  return pages.filter(page => page.section === section && page.slug !== '').sort(byOrder)
}

export function sectionPage(section: SectionId): DocPage | undefined {
  return pages.find(page => page.section === section && page.slug === '')
}

export const homePage: DocPage | undefined = pages.find(page => page.section === '' && page.path === '/')

/** A page, or a section route that redirects to its first page: both are reachable. */
export function routeExists(path: string): boolean {
  if (pageAt(path)) return true
  const section = path.replace(/^\//, '').split('/')[0] as SectionId
  return sectionIds.has(section) && pagesIn(section).length > 0
}

export const componentPages: DocPage[] = pagesIn('components').filter(page => page.status)

export const componentCategories: { id: string; title: string }[] = [
  { id: 'feedback', title: '反馈' },
  { id: 'navigation', title: '导航' },
  { id: 'layout', title: '布局' },
  { id: 'data', title: '数据' },
  { id: 'charts', title: '图表' },
  { id: 'actions', title: '动作（对照）' },
]

export const statusLabels: Record<ComponentStatus, string> = {
  adopted: '产品在用',
  reference: '对照参考',
  experimental: '实验',
  internal: '内部使用',
}
