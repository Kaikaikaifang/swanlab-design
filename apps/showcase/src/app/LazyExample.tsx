import { Component, useEffect, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { Skeleton } from '@botiverse/raft-ui'

import { loadExample } from '../content/examples'

/** A composition that throws (one that needs props, say) shows a note instead of breaking the page. */
class ExampleBoundary extends Component<{ path: string; children: ReactNode }, { error: Error | null }> {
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

/** Loads a composition by key and renders it on its own. */
export function LazyExample({ path }: { path: string }) {
  const [Example, setExample] = useState<ComponentType | null>(null)
  useEffect(() => {
    let cancelled = false
    setExample(null)
    void loadExample(path).then(component => {
      if (!cancelled) setExample(() => component)
    })
    return () => {
      cancelled = true
    }
  }, [path])
  if (!Example) return <Skeleton className="h-10 w-40" />
  return (
    <ExampleBoundary path={path}>
      <Example />
    </ExampleBoundary>
  )
}
