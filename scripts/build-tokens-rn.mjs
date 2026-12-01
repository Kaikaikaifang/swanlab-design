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
import assert from 'node:assert/strict'
import normalizeColor from '@react-native/normalize-colors'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT      = resolve(__dirname, '..')
const TOKENS_IN = resolve(ROOT, 'design/tokens/tokens.json')
const TS_OUT    = resolve(ROOT, 'packages/core/src/theme.generated.ts')

const CHECK_MODE = process.argv.includes('--check')

// ── Load ──────────────────────────────────────────────────────────────────
const tokens = JSON.parse(readFileSync(TOKENS_IN, 'utf8'))

// ── Color conversion ──────────────────────────────────────────────────────
// CSS keeps the original OKLCH strings. RN output uses the CSS Color 4
// OKLCH → OKLab → linear-sRGB → gamma-encoded-sRGB path, then clamps each
// linear channel to [0, 1] (simple gamut clipping) before emitting #rrggbb.
const OKLCH_PATTERN = /^oklch\(\s*([+-]?(?:\d+\.?\d*|\.\d+)%?)\s+([+-]?(?:\d+\.?\d*|\.\d+)%?)\s+([+-]?(?:\d+\.?\d*|\.\d+)(?:deg)?)(?:\s*\/\s*([+-]?(?:\d+\.?\d*|\.\d+)%?))?\s*\)$/i

function parseOklch(input) {
  const match = OKLCH_PATTERN.exec(input.trim())
  if (!match) return null
  const [, rawL, rawC, rawH, rawAlpha] = match
  const l = rawL.endsWith('%') ? Number.parseFloat(rawL) / 100 : Number.parseFloat(rawL)
  const c = rawC.endsWith('%') ? (Number.parseFloat(rawC) / 100) * 0.4 : Number.parseFloat(rawC)
  const h = Number.parseFloat(rawH)
  const alpha = rawAlpha === undefined
    ? 1
    : rawAlpha.endsWith('%') ? Number.parseFloat(rawAlpha) / 100 : Number.parseFloat(rawAlpha)
  if (![l, c, h, alpha].every(Number.isFinite)) return null
  return { l, c, h, alpha }
}

function oklchToLinearRgb({ l, c, h }) {
  const hue = h * Math.PI / 180
  const a = c * Math.cos(hue)
  const b = c * Math.sin(hue)
  const lPrime = l + 0.3963377774 * a + 0.2158037573 * b
  const mPrime = l - 0.1055613458 * a - 0.0638541728 * b
  const sPrime = l - 0.0894841775 * a - 1.291485548 * b
  const l3 = lPrime ** 3
  const m3 = mPrime ** 3
  const s3 = sPrime ** 3
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ]
}

const clamp01 = value => Math.min(1, Math.max(0, value))

function gammaEncode(linear) {
  const value = clamp01(linear)
  return value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055
}

const toHexByte = linear => Math.round(clamp01(gammaEncode(linear)) * 255)
  .toString(16)
  .padStart(2, '0')

function toRnColor(value) {
  const parsed = parseOklch(value)
  if (!parsed) return value
  const [r, g, b] = oklchToLinearRgb(parsed).map(toHexByte)
  const hex = `#${r}${g}${b}`
  if (parsed.alpha >= 1) return hex
  const alpha = Math.round(clamp01(parsed.alpha) * 255).toString(16).padStart(2, '0')
  return `${hex}${alpha}`
}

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
    // Only resolved color tokens are converted. Shadows, fonts, easing and
    // other strings must never enter the OKLCH parser.
    if (type === 'color') return toRnColor(value)

    // "NNpx" → number
    const pxMatch = value.match(/^(-?\d+(?:\.\d+)?)px$/)
    if (pxMatch) return parseFloat(pxMatch[1])

    // "NNms" → number
    const msMatch = value.match(/^(-?\d+(?:\.\d+)?)ms$/)
    if (msMatch) return parseFloat(msMatch[1])

    // Everything else (em, rem, shadow string, "none", …) → keep as string
    return value
  }

  // Fallback: stringify
  return String(value)
}

// ── Conversion references and RN parser guards ─────────────────────────────
function assertColorReferences() {
  // Independently checked against Color.js 0.6.0 using sRGB clip gamut mapping.
  const references = [
    ['oklch(0.70 0 0)', '#9e9e9e'],
    ['oklch(0.55 0 0)', '#717171'],
    ['oklch(0.14 0 0)', '#090909'],
    ['oklch(0.93 0 0)', '#e8e8e8'],
    ['oklch(0.759 0.155 92.93)', '#d3ad03'], // default brand-500
    ['oklch(0.637 0.13 92.64)', '#a78802'],  // default brand-600
    ['oklch(0.8829 0.1623 91.9)', '#ffd440'], // default brand-400
    ['oklch(70% 0% 0 / 50%)', '#9e9e9e80'],
  ]
  for (const [input, expected] of references) {
    assert.equal(toRnColor(input), expected, `reference conversion: ${input}`)
    assert.notEqual(normalizeColor(expected), null, `RN must parse ${expected}`)
  }

  // A deliberately out-of-sRGB color exercises channel clipping, not only
  // values that already fit the gamut. Color.js clips this to #f00.
  const extreme = parseOklch('oklch(0.70 0.4 30)')
  assert.ok(oklchToLinearRgb(extreme).some(channel => channel < 0 || channel > 1))
  assert.equal(toRnColor('oklch(0.70 0.4 30)'), '#ff0000')

  // Existing RN-compatible colors stay untouched; non-color token types never
  // enter the conversion path even if their payload resembles a color.
  assert.equal(toRnColor('#Ab12Ef'), '#Ab12Ef')
  const shadow = '0 1px 3px oklch(0.70 0 0)'
  assert.equal(toRnValue(shadow, 'shadow'), shadow)
  assert.deepEqual(toRnValue(['Space Grotesk', 'sans-serif'], 'fontFamily'), ['Space Grotesk', 'sans-serif'])
  assert.deepEqual(toRnValue([0.4, 0, 1, 1], 'cubicBezier'), [0.4, 0, 1, 1])

  // Guard precondition: the RN parser really rejects the source CSS-only value.
  assert.equal(normalizeColor('oklch(0.70 0 0)'), null)
}

function collectColorLeaves(node, path, out) {
  if (typeof node === 'string') {
    out.push({ path: path.join('.'), value: node })
    return out
  }
  if (node && typeof node === 'object' && !Array.isArray(node)) {
    for (const [key, value] of Object.entries(node)) collectColorLeaves(value, [...path, key], out)
  }
  return out
}

function assertRnThemeColors(namedTrees) {
  const counts = {}
  for (const [name, tree] of namedTrees) {
    const leaves = collectColorLeaves(tree.color, ['color'], [])
    const invalid = leaves.filter(({ value }) => normalizeColor(value) == null)
    assert.deepEqual(invalid, [], `${name} contains colors RN cannot parse`)
    counts[name] = leaves.length
  }
  return counts
}

function leafPaths(node, path = []) {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return [path.join('.')]
  return Object.entries(node).flatMap(([key, value]) => leafPaths(value, [...path, key]))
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
assertColorReferences()

const lightTree       = buildLightTree(tokens, null)
const darkTree        = buildDarkTree(tokens, null) ?? {}
const boringTree      = buildResolvedTree(tokens, null, ['boring'])
const boringDarkTree  = buildResolvedTree(tokens, null, ['dark', 'boring', 'boring-dark'])

const lightPaths = leafPaths(lightTree).sort()
assert.deepEqual(leafPaths(boringTree).sort(), lightPaths, 'themeBoring must preserve every leaf path')
assert.deepEqual(leafPaths(boringDarkTree).sort(), lightPaths, 'themeBoringDark must preserve every leaf path')
const rnColorCounts = assertRnThemeColors([
  ['theme', lightTree],
  ['themeDark', darkTree],
  ['themeBoring', boringTree],
  ['themeBoringDark', boringDarkTree],
])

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
    console.log(`theme.generated.ts is up to date; ${Object.values(rnColorCounts).reduce((a, b) => a + b, 0)} color leaves pass normalize-colors.`)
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
console.log(`  ${Object.entries(rnColorCounts).map(([name, count]) => `${name}=${count}`).join(', ')} color leaves pass normalize-colors`)
