export type FrontMatterValue = string | string[]

export interface FrontMatter {
  [key: string]: FrontMatterValue
}

/** `---` front matter with `key: value` lines; a value in brackets is a list. */
export function parseFrontMatter(raw: string): { meta: FrontMatter; body: string } {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!match) return { meta: {}, body: raw }
  const meta: FrontMatter = {}
  for (const line of match[1].split('\n')) {
    const colon = line.indexOf(':')
    if (colon === -1) continue
    const key = line.slice(0, colon).trim()
    let value: string = line.slice(colon + 1).trim()
    if (value.startsWith('[') && value.endsWith(']')) {
      meta[key] = value.slice(1, -1).split(',').map(item => unquote(item.trim())).filter(Boolean)
      continue
    }
    meta[key] = unquote(value)
  }
  return { meta, body: raw.slice(match[0].length) }
}

function unquote(value: string): string {
  return value.replace(/^['"]|['"]$/g, '')
}

export function text(meta: FrontMatter, key: string): string | undefined {
  const value = meta[key]
  return typeof value === 'string' ? value : undefined
}

export function list(meta: FrontMatter, key: string): string[] {
  const value = meta[key]
  if (Array.isArray(value)) return value
  return typeof value === 'string' && value ? [value] : []
}
