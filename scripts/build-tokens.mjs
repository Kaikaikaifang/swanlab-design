#!/usr/bin/env node
/**
 * scripts/build-tokens.mjs
 *
 * Reads design/tokens/tokens.json (W3C DTCG format) and writes
 * design/tokens/foundation.css and design/tokens/theme-boring.css.
 *
 * Flags:
 *   --check          Compare generated output with committed CSS files; exit 1 if different.
 *   --contrast-only  Run only the WCAG contrast check; do not write CSS.
 *
 * Exits 1 on contrast failures or (with --check) when CSS is out of sync.
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT       = resolve(__dirname, '..');
const TOKENS_IN      = resolve(ROOT, 'design/tokens/tokens.json');
const CSS_OUT        = resolve(ROOT, 'design/tokens/foundation.css');
const BORING_CSS_OUT = resolve(ROOT, 'design/tokens/theme-boring.css');

const args          = process.argv.slice(2);
const CHECK_MODE    = args.includes('--check');
const CONTRAST_ONLY = args.includes('--contrast-only');

// ── Load ──────────────────────────────────────────────────────────────────
const tokens = JSON.parse(readFileSync(TOKENS_IN, 'utf8'));

// ── CSS variable naming ───────────────────────────────────────────────────
/**
 * Map a token path array → CSS custom property name, or null to skip.
 *
 * Rules (all produce --sl-* variables):
 *   color.*         → --sl-{rest}             (drop 'color', join rest with '-')
 *   fontFamily.*    → --sl-font-{rest}
 *   fontSize.*      → --sl-text-{rest}
 *   fontWeight.*    → --sl-weight-{rest}
 *   lineHeight.*    → --sl-leading-{rest}
 *   letterSpacing.* → --sl-tracking-{rest}
 *   spacing.*       → --sl-space-{rest}        (key dots → hyphens, e.g. "0.5"→"0-5")
 *   borderRadius.*  → --sl-radius-{rest}
 *   shadow.*        → --sl-shadow-{rest}
 *   duration.*      → --sl-duration-{rest}
 *   easing.*        → --sl-ease-{rest}         (strip leading 'ease-' from key)
 *   zIndex.*        → --sl-z-{rest}
 *   number.*        → null  (no CSS output)
 */
const CATEGORY_PREFIX = {
  color:         null,        // special: drop 'color', use rest directly
  fontFamily:    'font',
  fontSize:      'text',
  fontWeight:    'weight',
  lineHeight:    'leading',
  letterSpacing: 'tracking',
  spacing:       'space',
  borderRadius:  'radius',
  shadow:        'shadow',
  duration:      'duration',
  easing:        'ease',
  zIndex:        'z',
  number:        undefined,   // undefined = skip entirely
};

function toCssVar(path) {
  const [category, ...rest] = path;
  const prefix = CATEGORY_PREFIX[category];
  if (prefix === undefined) return null;

  // Sanitize key names: replace '.' with '-' (spacing "0.5" → "0-5")
  let parts = rest.map(p => String(p).replace(/\./g, '-'));

  // Easing: strip leading 'ease-' so "ease-in-out" → "in-out", "spring" → "spring"
  if (category === 'easing') {
    parts = parts.map(p => p.replace(/^ease-/, ''));
  }

  const suffix = parts.join('-');
  return prefix === null ? `--sl-${suffix}` : `--sl-${prefix}-${suffix}`;
}

// ── Value formatting ──────────────────────────────────────────────────────
function toCssValue(value, type) {
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    if (type === 'fontFamily') {
      return value.map(f => /\s/.test(String(f)) ? `"${f}"` : f).join(', ');
    }
    if (type === 'cubicBezier') {
      return `cubic-bezier(${value.join(', ')})`;
    }
    return value.join(', ');
  }
  return String(value);
}

// ── Walk the token tree ───────────────────────────────────────────────────
function collectTokens(node, path, inheritedType, out) {
  for (const [key, val] of Object.entries(node)) {
    if (key.startsWith('$') || val == null || typeof val !== 'object') continue;

    const curPath = [...path, key];
    const type    = val.$type ?? inheritedType;

    if ('$value' in val) {
      const cssVar = toCssVar(curPath);
      if (!cssVar) continue;

      const entry = {
        path:  curPath,
        cssVar,
        value: toCssValue(val.$value, type),
      };
      if (val.$extensions?.modes?.dark != null) {
        entry.darkValue = toCssValue(val.$extensions.modes.dark, type);
      }
      if (val.$extensions?.modes?.boring != null) {
        entry.boringValue = toCssValue(val.$extensions.modes.boring, type);
      }
      if (val.$extensions?.modes?.['boring-dark'] != null) {
        entry.boringDarkValue = toCssValue(val.$extensions.modes['boring-dark'], type);
      }
      out.push(entry);
    } else {
      collectTokens(val, curPath, type, out);
    }
  }
}

const allTokens = [];
collectTokens(tokens, [], null, allTokens);

// ── WCAG contrast check (chart series only) ───────────────────────────────
function hexToLinear(channel) {
  const s = parseInt(channel, 16) / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const h   = hex.replace('#', '');
  const len = h.length === 3 ? 1 : 2;
  const [r, g, b] = [0, 1, 2].map(i => {
    const ch = h.slice(i * len, i * len + len);
    return hexToLinear(len === 1 ? ch + ch : ch);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1, hex2) {
  if (!hex1.startsWith('#') || !hex2.startsWith('#')) return Infinity;
  const l1 = luminance(hex1), l2 = luminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const LIGHT_BG  = '#ffffff';
const DARK_BG   = '#1c1917'; // stone-900 (new dark canvas)
const MIN_RATIO = 3.0;
let contrastErrors = 0;

for (const { path, cssVar, value, darkValue } of allTokens) {
  if (path[0] !== 'color' || path[1] !== 'chart' || path[2] !== 'series') continue;

  const lightRatio = contrastRatio(value, LIGHT_BG);
  if (lightRatio < MIN_RATIO) {
    console.error(`FAIL contrast ${cssVar} (light): ${lightRatio.toFixed(2)}:1 < ${MIN_RATIO}:1`);
    contrastErrors++;
  }

  const darkHex  = darkValue ?? value;
  const darkRatio = contrastRatio(darkHex, DARK_BG);
  if (darkRatio < MIN_RATIO) {
    console.error(`FAIL contrast ${cssVar} (dark): ${darkRatio.toFixed(2)}:1 < ${MIN_RATIO}:1`);
    contrastErrors++;
  }
}

if (CONTRAST_ONLY) {
  if (contrastErrors > 0) {
    process.stderr.write(`\n${contrastErrors} contrast error(s).\n`);
    process.exit(1);
  }
  console.log(`Contrast OK — all chart series pass ${MIN_RATIO}:1 on both themes.`);
  process.exit(0);
}

if (contrastErrors > 0) {
  process.stderr.write(`\nFix contrast errors in tokens.json before building.\n`);
  process.exit(1);
}

// ── Section grouping ──────────────────────────────────────────────────────
const SECTIONS = [
  { prefix: ['color', 'brand'],       label: 'Brand' },
  { prefix: ['color', 'neutral'],     label: 'Neutral' },
  { prefix: ['color', 'blue'],        label: 'Palette — Blue' },
  { prefix: ['color', 'emerald'],     label: 'Palette — Emerald' },
  { prefix: ['color', 'red'],         label: 'Palette — Red' },
  { prefix: ['color', 'amber'],       label: 'Palette — Amber' },
  { prefix: ['color', 'status'],      label: 'Status' },
  { prefix: ['color', 'surface'],     label: 'Semantic — Surface' },
  { prefix: ['color', 'text'],        label: 'Semantic — Text' },
  { prefix: ['color', 'border'],      label: 'Semantic — Border' },
  { prefix: ['color', 'interactive'], label: 'Semantic — Interactive' },
  { prefix: ['color', 'accent'],      label: 'Semantic — Accent' },
  { prefix: ['color', 'freshness'],   label: 'Data Freshness' },
  { prefix: ['color', 'chart'],       label: 'Chart' },
  { prefix: ['color', 'semantic'],    label: 'Semantic — Warning / Info' },
  { prefix: ['fontFamily'],           label: 'Typography — Font Family' },
  { prefix: ['fontSize'],             label: 'Typography — Font Size' },
  { prefix: ['fontWeight'],           label: 'Typography — Font Weight' },
  { prefix: ['lineHeight'],           label: 'Typography — Line Height' },
  { prefix: ['letterSpacing'],        label: 'Typography — Letter Spacing' },
  { prefix: ['spacing'],              label: 'Spacing' },
  { prefix: ['borderRadius'],         label: 'Border Radius' },
  { prefix: ['shadow'],               label: 'Shadow' },
  { prefix: ['duration'],             label: 'Transition — Duration' },
  { prefix: ['easing'],               label: 'Transition — Easing' },
  { prefix: ['zIndex'],               label: 'Z-Index' },
];

function sectionIndex(path) {
  for (let i = 0; i < SECTIONS.length; i++) {
    if (SECTIONS[i].prefix.every((p, j) => path[j] === p)) return i;
  }
  return SECTIONS.length;
}

// ── CSS generation ────────────────────────────────────────────────────────
function bar(label) {
  return '─'.repeat(Math.max(2, 52 - label.length));
}

function generateCss(all) {
  const lines = [
    '/* SwanLab Design Tokens — foundation.css',
    ' * Auto-generated from tokens.json (W3C DTCG)',
    ' * Do not edit by hand — run `pnpm tokens:build` to regenerate',
    ' */',
    '',
    ':root {',
  ];

  let curSec = -1;
  for (const { path, cssVar, value } of all) {
    const si = sectionIndex(path);
    if (si !== curSec) {
      if (curSec !== -1) lines.push('');
      const lbl = si < SECTIONS.length ? SECTIONS[si].label : 'Other';
      lines.push(`  /* ── ${lbl} ${bar(lbl)} */`);
      curSec = si;
    }
    lines.push(`  ${cssVar}: ${value};`);
  }

  lines.push('}', '');

  const dark = all.filter(t => t.darkValue != null);
  if (dark.length > 0) {
    lines.push('/* ── Dark Mode Overrides ───────────────────────────────────────────── */');
    lines.push('[data-theme="dark"] {');
    let curDarkSec = -1;
    for (const { path, cssVar, darkValue } of dark) {
      const si = sectionIndex(path);
      if (si !== curDarkSec) {
        if (curDarkSec !== -1) lines.push('');
        const lbl = si < SECTIONS.length ? SECTIONS[si].label : 'Other';
        lines.push(`  /* ${lbl} */`);
        curDarkSec = si;
      }
      lines.push(`  ${cssVar}: ${darkValue};`);
    }
    lines.push('}', '');
  }

  return lines.join('\n');
}

// ── Boring Gray CSS generation ────────────────────────────────────────────
function appendTokenSections(lines, entries, valueKey) {
  let currentSection = -1;
  for (const token of entries) {
    const si = sectionIndex(token.path);
    if (si !== currentSection) {
      if (currentSection !== -1) lines.push('');
      const label = si < SECTIONS.length ? SECTIONS[si].label : 'Other';
      lines.push(`  /* ${label} */`);
      currentSection = si;
    }
    lines.push(`  ${token.cssVar}: ${token[valueKey]};`);
  }
}

function generateBoringCss(all) {
  const boring = all.filter(t => t.boringValue != null);
  const boringDark = all.filter(t => t.boringDarkValue != null);

  // `boring-dark` does not match foundation.css's [data-theme="dark"].
  // Supply the inherited foundation dark baseline here as well, so the CSS
  // and the fully resolved RN themeBoringDark agree. Tokens with an explicit
  // Boring Dark value stay in the shared dark block above this one.
  const inheritedDark = all.filter(t => {
    if (t.boringDarkValue != null) return false;
    const lightResolved = t.boringValue ?? t.value;
    const darkResolved = t.boringValue ?? t.darkValue ?? t.value;
    return darkResolved !== lightResolved;
  }).map(t => ({
    ...t,
    inheritedDarkValue: t.boringValue ?? t.darkValue ?? t.value,
  }));

  const lines = [
    '/* SwanLab Design Tokens — theme-boring.css',
    ' * Auto-generated from tokens.json (W3C DTCG modes: boring, boring-dark)',
    ' * Do not edit by hand — run `pnpm tokens:build` to regenerate',
    ' *',
    ' * Load after foundation.css. :root intentionally makes Boring Gray the',
    ' * default even when a host rewrites or removes data-theme.',
    ' */',
    '',
    ':root {',
  ];
  appendTokenSections(lines, boring, 'boringValue');
  lines.push('}', '');

  lines.push('/* Boring Dark overrides shared by application and explicit theme names. */');
  lines.push('[data-theme="dark"],');
  lines.push('[data-theme="boring-dark"] {');
  appendTokenSections(lines, boringDark, 'boringDarkValue');
  lines.push('}', '');

  if (inheritedDark.length > 0) {
    lines.push('/* Foundation dark values inherited only by the explicit boring-dark name.');
    lines.push(' * These are not Boring-specific recolors of chart or information tokens. */');
    lines.push('[data-theme="boring-dark"] {');
    appendTokenSections(lines, inheritedDark, 'inheritedDarkValue');
    lines.push('}', '');
  }

  return lines.join('\n');
}

// ── Check mode ────────────────────────────────────────────────────────────
const css = generateCss(allTokens);
const boringCss = generateBoringCss(allTokens);

if (CHECK_MODE) {
  let stale = false;
  for (const [file, generated, name] of [
    [CSS_OUT, css, 'foundation.css'],
    [BORING_CSS_OUT, boringCss, 'theme-boring.css'],
  ]) {
    let committed;
    try { committed = readFileSync(file, 'utf8'); } catch {
      console.error(`Cannot read ${file}`);
      process.exit(1);
    }
    if (generated !== committed) {
      console.error(`${name} is out of sync with tokens.json. Run \`pnpm tokens:build\`.`);
      stale = true;
    }
  }
  if (stale) process.exit(1);
  console.log('foundation.css and theme-boring.css are up to date.');
  process.exit(0);
}

// ── Write ─────────────────────────────────────────────────────────────────
writeFileSync(CSS_OUT, css, 'utf8');
writeFileSync(BORING_CSS_OUT, boringCss, 'utf8');
const darkCount = allTokens.filter(t => t.darkValue != null).length;
console.log(`Written ${CSS_OUT}`);
console.log(`  ${allTokens.length} tokens, ${darkCount} with dark-mode override`);
console.log(`Written ${BORING_CSS_OUT}`);
console.log(`  ${allTokens.filter(t => t.boringValue != null).length} boring overrides, ${allTokens.filter(t => t.boringDarkValue != null).length} boring-dark overrides`);
