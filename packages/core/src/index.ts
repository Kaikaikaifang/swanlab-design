/**
 * @swanlab/core — Shared TypeScript utilities and types
 * Pure logic, no UI framework dependencies.
 */

// ── Experiment status ─────────────────────────────────────────────────────

export type ExperimentStatus =
  | 'running'
  | 'finished'
  | 'crashed'
  | 'stopped'
  | 'archived'
  | 'pending'
  | 'deleted'
  | 'failed'

export const EXPERIMENT_STATUSES: ExperimentStatus[] = [
  'running', 'finished', 'crashed', 'stopped',
  'archived', 'pending', 'deleted', 'failed',
]

export function isTerminalStatus(status: ExperimentStatus): boolean {
  return ['finished', 'crashed', 'stopped', 'deleted', 'failed'].includes(status)
}

export function isActiveStatus(status: ExperimentStatus): boolean {
  return ['running', 'pending'].includes(status)
}

// ── Freshness ─────────────────────────────────────────────────────────────

export type FreshnessState = 'live' | 'updating' | 'stale'

export function freshnessFromAge(ageMs: number): FreshnessState {
  if (ageMs < 5_000) return 'live'
  if (ageMs < 30_000) return 'updating'
  return 'stale'
}

// ── Metric / chart types ──────────────────────────────────────────────────

export interface MetricPoint {
  step: number
  value: number
  wallTime?: number
}

export interface MetricSeries {
  key: string
  experimentId: string
  experimentName: string
  points: MetricPoint[]
}

/** Series color index (1–8), wraps around for >8 series */
export function seriesColorIndex(index: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 {
  return ((index % 8) + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
}

// ── Charts ────────────────────────────────────────────────────────────────
export { lttb } from './chart'

// ── Pagination ────────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  truncated?: boolean
}

export const QUERY_HARD_LIMIT = 20_000

export function isTruncated<T>(result: PaginatedResult<T>): boolean {
  return result.truncated === true || result.items.length >= QUERY_HARD_LIMIT
}

// ── Formatting helpers ────────────────────────────────────────────────────

export function formatMetricValue(value: number, precision = 4): string {
  if (!isFinite(value)) return String(value)
  if (Math.abs(value) >= 1e4 || (Math.abs(value) < 1e-3 && value !== 0)) {
    return value.toExponential(2)
  }
  return value.toPrecision(precision).replace(/\.?0+$/, '')
}

export function formatDuration(ms: number): string {
  if (ms < 1_000) return `${ms}ms`
  const s = Math.floor(ms / 1_000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}h ${m % 60}m`
  if (m > 0) return `${m}m ${s % 60}s`
  return `${s}s`
}
