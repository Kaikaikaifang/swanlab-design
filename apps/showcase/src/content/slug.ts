export interface Heading {
  id: string
  title: string
  depth: 2 | 3
}

/** Anchor id of a heading: lowercase, spaces to dashes, punctuation dropped, CJK kept. */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
}

/** `##` and `###` headings outside code fences, with the ids the renderer gives them. */
export function headingsOf(body: string): Heading[] {
  const headings: Heading[] = []
  let fence = false
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) {
      fence = !fence
      continue
    }
    if (fence) continue
    const match = line.match(/^(#{2,3})\s+(.+)$/)
    if (!match) continue
    const title = match[2].replace(/\s+\{#[^}]*\}\s*$/, '').trim()
    headings.push({ id: slugify(title), title, depth: match[1].length as 2 | 3 })
  }
  return headings
}

/** Text of a React child tree, for ids and plain-text use. */
export function childText(children: unknown): string {
  if (children == null || children === false) return ''
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(childText).join('')
  if (typeof children === 'object' && 'props' in (children as { props: { children: unknown } })) {
    return childText((children as { props: { children: unknown } }).props.children)
  }
  return ''
}

export function scrollToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' })
}
