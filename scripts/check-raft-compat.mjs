#!/usr/bin/env node
/**
 * Validate the generated raft-ui compatibility layer against tokens.json.
 *
 * This deliberately resolves effective values instead of checking names alone:
 * - ordinary selection/focus is neutral in every host state;
 * - direct-you / agent-working yellow is an explicit exception;
 * - selected-sticker text, primary buttons, menus, table rows and info banners
 *   keep their required contrast;
 * - chart series and information statuses receive no Boring-specific recolor.
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tokens = JSON.parse(readFileSync(resolve(ROOT, 'design/tokens/tokens.json'), 'utf8'))
const css = readFileSync(resolve(ROOT, 'design/tokens/theme-boring.css'), 'utf8')

const tokenByVar = new Map()
function walk(node, path = []) {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$') || value == null || typeof value !== 'object') continue
    const current = [...path, key]
    if ('$value' in value) {
      if (current[0] === 'color') {
        const cssVar = `--sl-${current.slice(1).map(part => part.replace(/\./g, '-')).join('-')}`
        tokenByVar.set(cssVar, value)
      }
    } else walk(value, current)
  }
}
walk(tokens)

const STATES = [
  { name: 'boring', modes: ['boring'] },
  { name: 'boring-dark', modes: ['dark', 'boring', 'boring-dark'] },
  { name: 'host-light', modes: ['boring'] },
  { name: 'host-dark', modes: ['dark', 'boring', 'boring-dark'] },
  { name: 'no-attribute', modes: ['boring'] },
]

function resolveToken(cssVar, modes) {
  const token = tokenByVar.get(cssVar)
  assert.ok(token, `Missing token ${cssVar}`)
  let value = token.$value
  for (const mode of modes) {
    const override = token.$extensions?.modes?.[mode]
    if (override != null) value = override
  }
  return value
}

function declarations(marker) {
  const start = css.indexOf(marker)
  assert.ok(start >= 0, `Missing CSS block ${marker}`)
  const open = css.indexOf('{', start)
  const close = css.indexOf('}', open)
  return Object.fromEntries(
    [...css.slice(open + 1, close).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)]
      .map(match => [match[1], match[2].trim()]),
  )
}

const aliases = declarations(':root, .light, .dark {')
const active = declarations('[data-active] {')
const segmented = declarations('[data-slot="segmented-control-item"][data-checked] {')
const tableSelected = declarations('table tr[aria-selected="true"],')

function assertAlias(alias, token) {
  assert.equal(aliases[alias], `var(${token})`, `${alias} must map to ${token}`)
}

function assertNeutral(value, label) {
  if (value.startsWith('oklch(')) {
    const match = value.match(/^oklch\(\s*[\d.]+%?\s+([\d.]+)%?\s+/)
    assert.ok(match, `Cannot parse OKLCH chroma for ${label}: ${value}`)
    assert.equal(Number(match[1]), 0, `${label} must be achromatic: ${value}`)
    return
  }
  const hex = value.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})(?:[\da-f]{2})?$/i)
  assert.ok(hex, `${label} has unsupported color format: ${value}`)
  assert.ok(hex[1].toLowerCase() === hex[2].toLowerCase() && hex[2].toLowerCase() === hex[3].toLowerCase(),
    `${label} must be achromatic: ${value}`)
}

// ── OKLCH / hex → linear sRGB → WCAG contrast ──────────────────────────────
const clamp01 = value => Math.min(1, Math.max(0, value))
function gammaDecode(srgb) {
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}
function linearRgb(value) {
  if (value.startsWith('#')) {
    const hex = value.slice(1)
    const size = hex.length === 3 ? 1 : 2
    return [0, 1, 2].map(index => {
      const part = hex.slice(index * size, index * size + size)
      return gammaDecode(parseInt(size === 1 ? part + part : part, 16) / 255)
    })
  }
  const match = value.match(/^oklch\(\s*([\d.]+)%?\s+([\d.]+)%?\s+([\d.]+)(?:deg)?/)
  assert.ok(match, `Cannot convert ${value} to linear sRGB`)
  const l = Number(match[1])
  const c = Number(match[2])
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
function luminance(value) {
  const [r, g, b] = linearRgb(value).map(channel => clamp01(channel))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/**
 * `color-mix(in srgb, A p%, B)` as a CSS color string, mixed in both the gamma-encoded
 * sRGB space the browser uses and in linear light; the caller takes the lower contrast of
 * the two, so the assertion holds whichever way a renderer interpolates.
 */
function colorMix(value, resolve) {
  const match = value.match(/^color-mix\(in srgb,\s*var\((--[\w-]+)\)\s*([\d.]+)%,\s*var\((--[\w-]+)\)\)$/)
  assert.ok(match, `Cannot resolve ${value}`)
  const [, fgVar, percent, bgVar] = match
  const p = Number(percent) / 100
  const fg = linearRgb(resolve(fgVar))
  const bg = linearRgb(resolve(bgVar))
  const encode = c => {
    const v = clamp01(c) <= 0.0031308 ? clamp01(c) * 12.92 : 1.055 * clamp01(c) ** (1 / 2.4) - 0.055
    return Math.round(v * 255)
  }
  const linear = fg.map((c, index) => c * p + bg[index] * (1 - p))
  const gamma = fg.map((c, index) => encode(c) * p + encode(bg[index]) * (1 - p)).map(c => c / 255)
  const gammaDecoded = gamma.map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return [linear, gammaDecoded].map(([r, g, b]) => `#${[r, g, b].map(encode).map(c => c.toString(16).padStart(2, '0')).join('')}`)
}

/** The lower contrast a color-mix value reaches against a background, over both interpolation spaces. */
function contrastAny(value, background, resolve) {
  if (value.startsWith('color-mix(')) return Math.min(...colorMix(value, resolve).map(color => contrast(color, background)))
  return contrast(value, background)
}

const neutralAliases = {
  '--foreground': '--sl-text-default',
  '--foreground-muted': '--sl-text-muted',
  '--foreground-disabled': '--sl-text-disabled',
  '--layer-canvas': '--sl-surface-default',
  '--layer-sidebar': '--sl-surface-raised',
  '--layer-card': '--sl-surface-default',
  '--layer-popover': '--sl-surface-overlay',
  '--layer-frame': '--sl-surface-raised',
  '--layer-frame-active': '--sl-accent-strong',
  '--fill-cell-selected': '--sl-surface-inset',
  '--brand-strong': '--sl-accent-strong',
  '--brand-soft': '--sl-surface-inset',
  '--brand-400': '--sl-interactive-primary-bg',
  '--selected': '--sl-accent-strong',
  '--selection': '--sl-surface-inset',
  '--attention-strong': '--sl-accent-strong',
  '--attention-soft': '--sl-surface-inset',
  '--attention-400': '--sl-interactive-primary-bg',
}

const infoAliases = {
  '--info': '--sl-semantic-info-icon',
  '--info-strong': '--sl-semantic-info-text',
  '--info-muted': '--sl-semantic-info-border',
  '--info-soft': '--sl-semantic-info-bg',
}

const yellowExceptions = {
  '--you': '--sl-attention-you',
  '--presence-busy': '--sl-attention-you',
  '--presence-busy-soft': '--sl-attention-you-soft',
}

// Static rules outside the root alias block.
assert.equal(active['--sticker-ink'], 'var(--sl-text-inverse)')
assert.ok(active['--sticker-medium'].includes('var(--sl-text-inverse)'))
assert.equal(segmented['--sticker-ink'], 'var(--sl-text-inverse)')
assert.ok(segmented['--sticker-medium'].includes('var(--sl-text-inverse)'))
assert.equal(tableSelected['--info-soft'], 'var(--sl-surface-inset)')
assert.ok(aliases['--focus-ring'].includes('var(--sl-surface-default)'))
assert.ok(aliases['--focus-ring'].includes('var(--sl-accent-strong)'))

// Chart series and information statuses must not gain Boring-specific modes.
for (const [cssVar, token] of tokenByVar) {
  const isChartSeries = /^--sl-chart-series-\d+$/.test(cssVar)
  const isInformationStatus = /^--sl-status-(running|finished|crashed|stopped|failed)-/.test(cssVar)
  if (isChartSeries || isInformationStatus) {
    assert.equal(token.$extensions?.modes?.boring, undefined, `${cssVar} must not have a Boring recolor`)
    assert.equal(token.$extensions?.modes?.['boring-dark'], undefined, `${cssVar} must not have a Boring Dark recolor`)
  }
}

let contrastChecks = 0
for (const { name, modes } of STATES) {
  for (const [alias, token] of Object.entries(neutralAliases)) {
    assertAlias(alias, token)
    assertNeutral(resolveToken(token, modes), `${name} ${alias}`)
  }
  for (const stop of [50, 100, 200, 300, 500, 600, 700, 800, 900, 950]) {
    const token = `--sl-brand-${stop}`
    assertAlias(`--brand-${stop}`, token)
    assertAlias(`--attention-${stop}`, token)
    assertNeutral(resolveToken(token, modes), `${name} brand/attention-${stop}`)
  }
  for (const [alias, token] of Object.entries(infoAliases)) assertAlias(alias, token)
  for (const [alias, token] of Object.entries(yellowExceptions)) {
    assertAlias(alias, token)
    const value = resolveToken(token, modes)
    const chroma = Number(value.match(/^oklch\(\s*[\d.]+%?\s+([\d.]+)%?\s+/)[1])
    assert.ok(chroma > 0, `${name} ${alias} is the explicit chromatic exception`)
  }

  const selected = resolveToken('--sl-accent-strong', modes)
  const selectedText = resolveToken('--sl-text-inverse', modes)
  const you = resolveToken('--sl-attention-you', modes)
  assert.notEqual(selected, you, `${name}: ordinary selection must not reuse direct-you yellow`)

  const surface = resolveToken('--sl-surface-default', modes)
  const surfaceInset = resolveToken('--sl-surface-inset', modes)
  const foreground = resolveToken('--sl-text-default', modes)
  const primary = resolveToken('--sl-interactive-primary-bg', modes)
  const infoText = resolveToken('--sl-semantic-info-text', modes)
  const infoBg = resolveToken('--sl-semantic-info-bg', modes)

  assert.ok(contrast(selected, selectedText) >= 4.5, `${name}: selected sticker text contrast`)
  assert.ok(contrast(selected, surface) >= 3, `${name}: focus/accent contrast`)
  assert.ok(contrast(primary, 'oklch(0.1813 0.005 17.62)') >= 4.5, `${name}: primary sticker text contrast`)
  assert.ok(contrast(surfaceInset, foreground) >= 4.5, `${name}: menu/selected-row text contrast`)
  assert.ok(contrast(infoText, infoBg) >= 4.5, `${name}: information banner text contrast`)

  // The HUD (raft-ui toast, tooltip): background and both text tiers must hold on the
  // surface a real portal actually paints (review A: dark toast was 1:1).
  assertAlias('--layer-hud', '--sl-chart-tooltip-bg')
  assertAlias('--layer-hud-foreground', '--sl-chart-tooltip-text')
  assertAlias('--foreground-on-hud', '--sl-chart-tooltip-text')
  const hudBg = resolveToken('--sl-chart-tooltip-bg', modes)
  const hudText = resolveToken('--sl-chart-tooltip-text', modes)
  assert.ok(contrast(hudText, hudBg) >= 4.5, `${name}: HUD title contrast`)
  const hudMuted = contrastAny(aliases['--foreground-on-hud-muted'], hudBg, token => resolveToken(token, modes))
  assert.ok(hudMuted >= 4.5, `${name}: HUD description contrast (${hudMuted.toFixed(2)}:1)`)
  contrastChecks += 7
}

console.log(`Raft compatibility OK — ${Object.keys(aliases).length} aliases, ${STATES.length} host states, ${contrastChecks} contrast checks; yellow only in ${Object.keys(yellowExceptions).join(', ')}.`)
