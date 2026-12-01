#!/usr/bin/env node
/**
 * scripts/build-tokens-rn.mjs
 *
 * Reads design/tokens/tokens.json (W3C DTCG format) and writes
 * packages/core/src/theme.generated.ts for React Native consumption.
 *
 * Values are resolved to raw primitives:
 *   - Colors            → hex string   "#7c3aed"
 *   - px dimensions     → unitless number  10
 *   - em/rem dimensions → string as-is  "0.025em"
 *   - duration (ms)     → number  150
 *   - cubicBezier       → number[4] tuple  [0.4, 0, 0.2, 1]
 *   - fontFamily        → string[]  ["Inter", "ui-sans-serif", ...]
 *   - shadow / other    → string as-is
 *   - number            → number  500
 *
 * Flags:
 *   --check   Compare generated output with committed .ts; exit 1 if different.
 *
 * Exits 1 when --check detects drift.
 */

import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT      = resolve(__dirname, '..')
const TOKENS_IN = resolve(ROOT, 'design/tokens/tokens.json')
const TS_OUT    = resolve(ROOT, 'packages/core/src/theme.generated.ts')

const CHECK_MODE = process.argv.includes('--check')

// ── Load ──────────────────────────────────────────────────────────────────
const tokens = JSON.parse(readFileSync(TOKENS_IN, 'utf8'))

// ── RN value conversion ───────────────────────────────────────────────────
/**
 * Convert a W3C DTCG $value to a React Native–friendly primitive.
 *
 * @param {unknown} value  Raw $value from tokens.json
 * @param {string|null} type  Resolved $type (may be inherited)
 * @returns {string | number | number[] | string[]}
 */
function toRnValue(value, type) {
  // cubicBezier → keep as number[4] array (Animated.Easing compatible)
  if (type === 'cubicBezier' && Array.isArray(value)) return value

  // fontFamily → keep as string[]
  if (type === 'fontFamily' && Array.isArray(value)) return value

  // Plain number (e.g. zIndex, number.*)
  if (typeof value === 'number') return value

  if (typeof value === 'string') {
    // "NNpx" → number
    const pxMatch = value.match(/^(-?\d+(?:\.\d+)?)px$/)
    if (pxMatch) return parseFloat(pxMatch[1])

    // "NNms" → number
    const msMatch = value.match(/^(-?\d+(?:\.\d+)?)ms$/)
    if (msMatch) return parseFloat(msMatch[1])

    // Everything else (hex, em, rem, shadow string, "none", …) → keep as string
    return value
  }

  // Fallback: stringify
  return String(value)
}

// ── Tree walker ───────────────────────────────────────────────────────────
/**
 * Recursively build a plain object tree of resolved light values.
 *
 * @param {object} node
 * @param {string|null} inheritedType
 * @returns {object}
 */
function buildLightTree(node, inheritedType) {
  const result = {}
  for (const [key, val] of Object.entries(node)) {
    if (key.startsWith('$') || val == null || typeof val !== 'object') continue
    const type = val.$type ?? inheritedType
    if ('$value' in val) {
      result[key] = toRnValue(val.$value, type)
    } else {
      const sub = buildLightTree(val, type)
      if (Object.keys(sub).length > 0) result[key] = sub
    }
  }
  return result
}

/**
 * Recursively build a partial tree of dark-mode override values only.
 * Returns null for branches that contain no dark overrides.
 *
 * @param {object} node
 * @param {string|null} inheritedType
 * @returns {object|null}
 */
function buildDarkTree(node, inheritedType) {
  const result = {}
  for (const [key, val] of Object.entries(node)) {
    if (key.startsWith('$') || val == null || typeof val !== 'object') continue
    const type = val.$type ?? inheritedType
    if ('$value' in val) {
      const dark = val.$extensions?.modes?.dark
      if (dark != null) result[key] = toRnValue(dark, type)
    } else {
      const sub = buildDarkTree(val, type)
      if (sub !== null) result[key] = sub
    }
  }
  return Object.keys(result).length > 0 ? result : null
}

/**
 * Build a complete theme by applying mode overrides in order to each leaf.
 * Every token is present; consumers never need to deep-merge another theme.
 */
function buildResolvedTree(node, inheritedType, modes) {
  const result = {}
  for (const [key, val] of Object.entries(node)) {
    if (key.startsWith('$') || val == null || typeof val !== 'object') continue
    const type = val.$type ?? inheritedType
    if ('$value' in val) {
      let value = val.$value
      for (const mode of modes) {
        const override = val.$extensions?.modes?.[mode]
        if (override != null) value = override
      }
      result[key] = toRnValue(value, type)
    } else {
      const sub = buildResolvedTree(val, type, modes)
      if (Object.keys(sub).length > 0) result[key] = sub
    }
  }
  return result
}

// ── TypeScript serialiser ─────────────────────────────────────────────────
/**
 * Serialize a value tree to TypeScript object literal syntax.
 * Quoted keys are used for identifiers starting with a digit or containing
 * non-word characters (e.g. "50", "2xs", "ease-in").
 *
 * @param {unknown} value
 * @param {number} depth  Current indentation depth
 * @returns {string}
 */
function serialize(value, depth = 0) {
  const pad   = '  '.repeat(depth)
  const inner = '  '.repeat(depth + 1)

  if (Array.isArray(value)) {
    // number[] tuples (cubicBezier) or string[] (fontFamily) — stay on one line
    const items = value.map(v => (typeof v === 'string' ? JSON.stringify(v) : String(v)))
    return `[${items.join(', ')}]`
  }

  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value)
    if (entries.length === 0) return '{}'
    const lines = entries.map(([k, v]) => {
      const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)
      return `${inner}${key}: ${serialize(v, depth + 1)},`
    })
    return `{\n${lines.join('\n')}\n${pad}}`
  }

  if (typeof value === 'string') return JSON.stringify(value)
  return String(value) // number, boolean
}

// ── Build trees ───────────────────────────────────────────────────────────
const lightTree       = buildLightTree(tokens, null)
const darkTree        = buildDarkTree(tokens, null) ?? {}
const boringTree      = buildResolvedTree(tokens, null, ['boring'])
const boringDarkTree  = buildResolvedTree(tokens, null, ['dark', 'boring', 'boring-dark'])

// ── Count stats ───────────────────────────────────────────────────────────
function countLeaves(obj) {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return 1
  return Object.values(obj).reduce((n, v) => n + countLeaves(v), 0)
}
const lightCount      = countLeaves(lightTree)
const darkCount       = countLeaves(darkTree)
const boringCount     = countLeaves(boringTree)
const boringDarkCount = countLeaves(boringDarkTree)

// ── Generate TypeScript ───────────────────────────────────────────────────
function generateTs(light, dark, boring, boringDark) {
  return [
    '/* SwanLab Design Tokens — theme.generated.ts',
    ' * Auto-generated from tokens.json (W3C DTCG)',
    ' * Do not edit by hand — run `pnpm tokens:build:rn` to regenerate',
    ' */',
    '',
    '/**',
    ' * Light-mode design token values for React Native.',
    ' *',
    ' * Values are raw primitives ready for use in StyleSheet.create():',
    ' *   - colors          → hex string        theme.color.brand["500"]',
    ' *   - px dimensions   → unitless number   theme.fontSize["2xs"]  // 10',
    ' *   - durations       → milliseconds      theme.duration.fast    // 100',
    ' *   - easing curves   → number[4] tuple   theme.easing["ease-in"]',
    ' *   - font families   → string[]          theme.fontFamily.sans',
    ' */',
    `export const theme = ${serialize(light)} as const`,
    '',
    '/** Inferred type of the full light theme object. */',
    'export type Theme = typeof theme',
    '',
    '/**',
    ' * Dark-mode overrides.',
    ' * Contains only the tokens that differ from light mode.',
    ' * Merge with `theme` using your preferred deep-merge utility.',
    ' */',
    `export const themeDark = ${serialize(dark)} as const`,
    '',
    '/** Inferred type of the dark-mode overrides (deep partial). */',
    'export type ThemeDark = typeof themeDark',
    '',
    '/** Fully resolved Boring Gray light theme; no consumer-side merge required. */',
    `export const themeBoring = ${serialize(boring)} as const`,
    '',
    'export type ThemeBoring = typeof themeBoring',
    '',
    '/** Fully resolved Boring Gray dark theme (default → dark → boring → boring-dark). */',
    `export const themeBoringDark = ${serialize(boringDark)} as const`,
    '',
    'export type ThemeBoringDark = typeof themeBoringDark',
    '',
  ].join('\n')
}

const ts = generateTs(lightTree, darkTree, boringTree, boringDarkTree)

// ── Check mode ────────────────────────────────────────────────────────────
if (CHECK_MODE) {
  let committed
  try { committed = readFileSync(TS_OUT, 'utf8') } catch {
    console.error(`Cannot read ${TS_OUT}`)
    process.exit(1)
  }
  if (ts === committed) {
    console.log('theme.generated.ts is up to date.')
    process.exit(0)
  }
  console.error('theme.generated.ts is out of sync with tokens.json. Run `pnpm tokens:build:rn`.')
  process.exit(1)
}

// ── Write ─────────────────────────────────────────────────────────────────
writeFileSync(TS_OUT, ts, 'utf8')
console.log(`Written ${TS_OUT}`)
console.log(`  ${lightCount} light tokens, ${darkCount} dark-mode overrides`)
console.log(`  ${boringCount} boring tokens, ${boringDarkCount} boring-dark tokens (fully resolved)`)
