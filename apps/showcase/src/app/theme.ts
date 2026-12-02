import { useCallback, useSyncExternalStore } from 'react'

export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'swanlab-showcase-theme'

const listeners = new Set<() => void>()

function readMode(): ThemeMode {
  return document.documentElement.getAttribute('data-theme') === 'boring-dark' ? 'dark' : 'light'
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * The site's mode. `data-theme` on <html> is the one input: it drives the `--sl-*`
 * tokens, and the light/dark class beside it is what raft-ui reads (the same pair a
 * product host sets). The choice is kept in localStorage so a reload keeps it.
 */
export function useTheme(): { mode: ThemeMode; setMode: (mode: ThemeMode) => void } {
  const mode = useSyncExternalStore(subscribe, readMode, () => 'light' as ThemeMode)
  const setMode = useCallback((next: ThemeMode) => {
    const root = document.documentElement
    root.setAttribute('data-theme', next === 'dark' ? 'boring-dark' : 'boring')
    root.classList.toggle('dark', next === 'dark')
    root.classList.toggle('light', next !== 'dark')
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode: the choice simply does not survive a reload.
    }
    listeners.forEach(listener => listener())
  }, [])
  return { mode, setMode }
}
