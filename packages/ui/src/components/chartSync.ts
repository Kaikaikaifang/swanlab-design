import * as React from 'react'

type Listener = () => void

interface SyncGroup {
  /** Training step the hovered chart of this group is on; `null` once the pointer leaves. */
  step: number | null
  listeners: Set<Listener>
}

// Synchronized charts are sibling components, so a React context cannot carry the
// hovered step from the chart under the pointer to the charts it drives. The store
// is keyed by product-level syncId and only retains groups with a mounted listener.
const groups = new Map<string, SyncGroup>()

function groupOf(syncId: string): SyncGroup {
  let group = groups.get(syncId)
  if (!group) {
    group = { step: null, listeners: new Set() }
    groups.set(syncId, group)
  }
  return group
}

function readStep(activeLabel: unknown): number | null {
  if (activeLabel === null || activeLabel === undefined || activeLabel === '') return null
  const step = Number(activeLabel)
  return Number.isFinite(step) ? step : null
}

/** Record which training step the hovered chart of a sync group is on. */
export function publishSyncedStep(syncId: string | undefined, activeLabel: unknown): void {
  if (!syncId) return
  const step = readStep(activeLabel)
  const group = groups.get(syncId)
  // A late Recharts callback after the last unmount must not recreate a stale group.
  if (!group) return
  if (group.step === step) return
  group.step = step
  group.listeners.forEach(listener => listener())
}

/** The training step another chart in the same sync group hovers, or `null` when the group is idle. */
export function useSyncedStep(syncId?: string): number | null {
  const subscribe = React.useCallback((listener: Listener) => {
    if (!syncId) return () => {}
    const group = groupOf(syncId)
    group.listeners.add(listener)
    return () => {
      group.listeners.delete(listener)
      if (group.listeners.size === 0 && groups.get(syncId) === group) groups.delete(syncId)
    }
  }, [syncId])
  // Reads (including SSR's getServerSnapshot) must not allocate: only a real
  // subscription retains a group; a render-only component never leaves one behind.
  const getSnapshot = React.useCallback(() => (syncId ? (groups.get(syncId)?.step ?? null) : null), [syncId])
  return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
