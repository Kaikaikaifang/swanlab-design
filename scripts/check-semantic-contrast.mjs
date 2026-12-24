#!/usr/bin/env node
/** WCAG contrast checks for consumed text, interaction and status token pairs. */

import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tokens = JSON.parse(readFileSync(resolve(ROOT, 'design/tokens/tokens.json'), 'utf8'))
const tokenByVar = new Map()

function walk(node, path = []) {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$') || value == null || typeof value !== 'object') continue
    const current = [...path, key]
    if ('$value' in value) {
      if (current[0] === 'color') tokenByVar.set(`--sl-${current.slice(1).join('-')}`, value)
    } else walk(value, current)
  }
}
walk(tokens)

const STATES = [
  { name: 'default-light', modes: [] },
  { name: 'default-dark', modes: ['dark'] },
  { name: 'boring-light', modes: ['boring'] },
  { name: 'boring-dark', modes: ['dark', 'boring', 'boring-dark'] },
]

function tokenValue(cssVar, modes) {
  const token = tokenByVar.get(cssVar)
  if (!token) throw new Error(`Missing ${cssVar}`)
  let value = token.$value
  for (const mode of modes) {
    const override = token.$extensions?.modes?.[mode]
    if (override != null) value = override
  }
  return value
}

const clamp01 = value => Math.min(1, Math.max(0, value))
const gammaDecode = value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4

function linearRgb(value) {
  if (value.startsWith('#')) {
    const hex = value.slice(1)
    const size = hex.length === 3 ? 1 : 2
    return [0, 1, 2].map(index => {
      const part = hex.slice(index * size, index * size + size)
      return gammaDecode(parseInt(size === 1 ? part + part : part, 16) / 255)
    })
  }
  const match = value.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?/)
  if (!match) throw new Error(`Unsupported color ${value}`)
  const l = match[1].endsWith('%') ? Number.parseFloat(match[1]) / 100 : Number(match[1])
  const c = match[2].endsWith('%') ? Number.parseFloat(match[2]) / 100 * 0.4 : Number(match[2])
  const h = Number(match[3]) * Math.PI / 180
  const a = c * Math.cos(h)
  const b = c * Math.sin(h)
  const lp = l + 0.3963377774 * a + 0.2158037573 * b
  const mp = l - 0.1055613458 * a - 0.0638541728 * b
  const sp = l - 0.0894841775 * a - 1.291485548 * b
  const l3 = lp ** 3
  const m3 = mp ** 3
  const s3 = sp ** 3
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ].map(clamp01)
}

function contrast(a, b) {
  const luminance = value => {
    const [r, g, b] = linearRgb(value)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export const pairs = [
  { name: 'text/default', foreground: '--sl-text-default', background: '--sl-surface-default', minimum: 4.5 },
  { name: 'text/muted', foreground: '--sl-text-muted', background: '--sl-surface-default', minimum: 4.5 },
  { name: 'interactive/primary', foreground: '--sl-interactive-primary-text', background: '--sl-interactive-primary-bg', minimum: 4.5 },
  { name: 'interactive/secondary', foreground: '--sl-interactive-secondary-text', background: '--sl-interactive-secondary-bg', minimum: 4.5 },
  { name: 'interactive/ghost', foreground: '--sl-interactive-ghost-text', background: '--sl-surface-default', minimum: 4.5 },
  { name: 'interactive/danger-label', foreground: '--sl-interactive-danger-strong-foreground', background: '--sl-interactive-danger-strong-surface', minimum: 4.5 },
  { name: 'interactive/danger-label-hover', foreground: '--sl-interactive-danger-strong-foreground', background: '--sl-interactive-danger-strong-hover', minimum: 4.5 },
  { name: 'interactive/danger-text', foreground: '--sl-interactive-danger-strong-text', background: '--sl-surface-default', minimum: 4.5 },
  { name: 'interactive/danger-text-raised', foreground: '--sl-interactive-danger-strong-text', background: '--sl-surface-raised', minimum: 4.5 },
  { name: 'interactive/danger-text-inset', foreground: '--sl-interactive-danger-strong-text', background: '--sl-surface-inset', minimum: 4.5 },
  { name: 'focus/accent', foreground: '--sl-accent-strong', background: '--sl-surface-default', minimum: 3 },
  { name: 'interactive/danger-surface', foreground: '--sl-interactive-danger-strong-surface', background: '--sl-surface-default', minimum: 3 },
  { name: 'interactive/danger-surface-raised', foreground: '--sl-interactive-danger-strong-surface', background: '--sl-surface-raised', minimum: 3 },
  { name: 'interactive/danger-surface-inset', foreground: '--sl-interactive-danger-strong-surface', background: '--sl-surface-inset', minimum: 3 },
  { name: 'interactive/danger-border', foreground: '--sl-interactive-danger-strong-border', background: '--sl-surface-default', minimum: 3 },
  { name: 'interactive/danger-border-raised', foreground: '--sl-interactive-danger-strong-border', background: '--sl-surface-raised', minimum: 3 },
  { name: 'interactive/danger-border-inset', foreground: '--sl-interactive-danger-strong-border', background: '--sl-surface-inset', minimum: 3 },
  { name: 'chart/tooltip', foreground: '--sl-chart-tooltip-text', background: '--sl-chart-tooltip-bg', minimum: 4.5 },
  // Axis labels are read, not decoration: both chart surfaces a LineChart is drawn on.
  { name: 'chart/axis-label', foreground: '--sl-chart-axis-label', background: '--sl-surface-default', minimum: 4.5 },
  { name: 'chart/axis-label/raised', foreground: '--sl-chart-axis-label', background: '--sl-surface-raised', minimum: 4.5 },
]

for (const status of ['running', 'finished', 'crashed', 'stopped', 'archived', 'pending', 'deleted', 'failed']) {
  pairs.push({
    name: `status/${status}`,
    foreground: `--sl-status-${status}-text`,
    background: `--sl-status-${status}-bg`,
    minimum: 4.5,
  })
}
for (const semantic of ['warning', 'info']) {
  pairs.push({
    name: `semantic/${semantic}`,
    foreground: `--sl-semantic-${semantic}-text`,
    background: `--sl-semantic-${semantic}-bg`,
    minimum: 4.5,
  })
}

/**
 * Every semantic pair in every host state, with its ratio. Exported for the showcase's
 * metrics (scripts/showcase-metrics.mjs) so the site never hand-copies a number;
 * run directly, this file stays the CI check with the same output and exit code.
 */
export function semanticContrastReport() {
  const results = []
  for (const { name, modes } of STATES) {
    for (const pair of pairs) {
      const foreground = tokenValue(pair.foreground, modes)
      const background = tokenValue(pair.background, modes)
      results.push({ state: name, name: pair.name, minimum: pair.minimum, ratio: contrast(foreground, background), foreground, background })
    }
  }
  return results
}

export { contrast, tokenValue, STATES as CONTRAST_STATES, pairs as SEMANTIC_PAIRS }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const failures = []
  let checks = 0
  for (const { state, name, minimum, ratio, foreground, background } of semanticContrastReport()) {
    checks++
    if (name === 'status/deleted' && (state === 'default-dark' || state === 'boring-dark')) {
      console.log(`${state} status/deleted: ${ratio.toFixed(2)}:1`)
    }
    if (name === 'chart/tooltip' && (state === 'default-dark' || state === 'boring-dark')) {
      console.log(`${state} chart/tooltip: ${ratio.toFixed(2)}:1`)
    }
    if (ratio + 1e-6 < minimum) {
      failures.push(`${state} ${name}: ${ratio.toFixed(2)}:1 < ${minimum}:1 (${foreground} on ${background})`)
    }
  }

  if (failures.length) {
    console.error(failures.join('\n'))
    process.exit(1)
  }
  console.log(`Semantic contrast OK — ${checks} text/interaction/status pairs across ${STATES.length} modes.`)
}
