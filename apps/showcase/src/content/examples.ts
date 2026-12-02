/**
 * The `example` registry: a block names a composition by its path under src/examples
 * without the extension (`pagination-bar/controlled`). Compositions load lazily; the
 * source a reader copies is the file with its `@docs-source-strip` blocks removed.
 */
const modules = import.meta.glob<Record<string, unknown>>('../examples/**/*.tsx')
const sources = import.meta.glob<string>('../examples/**/*.tsx', { query: '?raw', import: 'default', eager: true })

function keyOf(path: string): string {
  return path.replace(/^\.\.\/examples\//, '').replace(/\.tsx$/, '')
}

const loaderByKey = new Map(Object.entries(modules).map(([path, load]) => [keyOf(path), load]))
const sourceByKey = new Map(Object.entries(sources).map(([path, source]) => [keyOf(path), source]))

export const exampleKeys = [...loaderByKey.keys()].sort()

export function hasExample(key: string): boolean {
  return loaderByKey.has(key)
}

export async function loadExample(key: string): Promise<React.ComponentType | null> {
  const load = loaderByKey.get(key)
  if (!load) return null
  const exports = await load()
  const component = exports.default
  return typeof component === 'function' || (component && typeof component === 'object' && '$$typeof' in component)
    ? (component as React.ComponentType)
    : null
}

/** The file as a reader should copy it: display-shell blocks (imports of helpers, meta) removed. */
export function exampleSource(key: string): string | null {
  const source = sourceByKey.get(key)
  if (source == null) return null
  return source
    .replace(/^[ \t]*\/\/ @docs-source-strip-start\n[\s\S]*?^[ \t]*\/\/ @docs-source-strip-end\n?/gm, '')
    .replace(/^[ \t]*\{\/\* @docs-source-strip-start \*\/\}\n[\s\S]*?^[ \t]*\{\/\* @docs-source-strip-end \*\/\}\n?/gm, '')
    .trim() + '\n'
}
