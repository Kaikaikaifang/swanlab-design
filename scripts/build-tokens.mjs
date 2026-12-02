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
  { prefix: ['color', 'attention'],   label: 'Product Attention — Explicit Yellow' },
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

function appendRaftCompatibility(lines) {
  lines.push('/* ── raft-ui compatibility ───────────────────────────────────────────');
  lines.push(' * Semantic aliases only: no second palette. Ordinary selection is neutral;');
  lines.push(' * yellow is allowed only for direct-you / agent-working product semantics. */');
  lines.push(':root, .light, .dark {');

  const groups = [
    ['Text and foreground', {
      '--foreground': 'var(--sl-text-default)',
      '--foreground-muted': 'var(--sl-text-muted)',
      '--foreground-hint': 'var(--sl-text-muted)',
      '--foreground-disabled': 'var(--sl-text-disabled)',
      '--foreground-inverse': 'var(--sl-text-inverse)',
      '--foreground-link': 'var(--sl-semantic-info-text)',
      // The HUD (toast, tooltip) is the chart-tooltip surface in every mode: a dark ink
      // panel in light, a dark panel in dark. Its text is that surface's own text token,
      // not text-inverse (which is dark on dark in dark modes: 1:1, review A P1).
      '--foreground-on-hud': 'var(--sl-chart-tooltip-text)',
      '--foreground-on-hud-muted': 'color-mix(in srgb, var(--sl-chart-tooltip-text) 70%, var(--sl-chart-tooltip-bg))',
      '--foreground-on-frame': 'var(--sl-text-default)',
      '--foreground-on-frame-muted': 'var(--sl-text-muted)',
      '--foreground-on-frame-active': 'var(--sl-text-inverse)',
    }],
    ['Surfaces and elevation', {
      '--layer-canvas': 'var(--sl-surface-default)',
      '--layer-sidebar': 'var(--sl-surface-raised)',
      '--layer-card': 'var(--sl-surface-default)',
      '--layer-popover': 'var(--sl-surface-overlay)',
      '--layer-hud': 'var(--sl-chart-tooltip-bg)',
      '--layer-hud-foreground': 'var(--sl-chart-tooltip-text)',
      '--layer-code': 'var(--sl-surface-inset)',
      '--layer-frame': 'var(--sl-surface-raised)',
      '--layer-frame-active': 'var(--sl-accent-strong)',
      '--layer-veil': 'color-mix(in srgb, var(--sl-surface-default) 80%, transparent)',
    }],
    ['Interaction fills and lines', {
      '--fill-muted': 'var(--sl-surface-inset)',
      '--fill-strong': 'var(--sl-surface-raised)',
      '--fill-subtle': 'color-mix(in oklch, var(--sl-text-default) 4%, transparent)',
      '--fill-medium': 'color-mix(in oklch, var(--sl-text-default) 8%, transparent)',
      '--fill-frame-medium': 'color-mix(in oklch, var(--sl-text-default) 8%, transparent)',
      '--fill-cell-hover': 'var(--fill-subtle)',
      '--fill-cell-press': 'var(--fill-medium)',
      '--fill-cell-selected': 'var(--sl-surface-inset)',
      '--line-strong': 'var(--sl-border-strong)',
      '--line-seam': 'var(--sl-border-default)',
      '--line-hairline': 'var(--sl-border-subtle)',
      '--line-frame-active': 'var(--sl-text-inverse)',
    }],
    ['Neutral brand, selection and focus', {
      '--brand-strong': 'var(--sl-accent-strong)',
      '--brand-soft': 'var(--sl-surface-inset)',
      '--brand-edge': 'var(--sl-border-strong)',
      '--brand-glow': 'var(--sl-accent-strong)',
      '--brand-400': 'var(--sl-interactive-primary-bg)',
      '--selected': 'var(--sl-accent-strong)',
      '--selection': 'var(--sl-surface-inset)',
      '--focus-ring': '0 0 0 2px var(--sl-surface-default), 0 0 0 4px var(--sl-accent-strong)',
    }],
    ['Authorized yellow only: direct-you and agent working', {
      '--you': 'var(--sl-attention-you)',
      '--presence-busy': 'var(--sl-attention-you)',
      '--presence-busy-soft': 'var(--sl-attention-you-soft)',
    }],
    ['Attention becomes a neutral action family in Boring', {
      '--attention-strong': 'var(--sl-accent-strong)',
      '--attention-soft': 'var(--sl-surface-inset)',
      '--attention-400': 'var(--sl-interactive-primary-bg)',
    }],
    ['Information colors stay semantic', {
      '--info': 'var(--sl-semantic-info-icon)',
      '--info-strong': 'var(--sl-semantic-info-text)',
      '--info-muted': 'var(--sl-semantic-info-border)',
      '--info-soft': 'var(--sl-semantic-info-bg)',
      '--success': 'var(--sl-status-finished-icon)',
      '--success-foreground': 'var(--sl-interactive-primary-text)',
      '--success-strong': 'var(--sl-status-finished-text)',
      '--success-muted': 'var(--sl-status-finished-border)',
      '--success-soft': 'var(--sl-status-finished-bg)',
      '--warning': 'var(--sl-semantic-warning-icon)',
      '--warning-foreground': 'var(--sl-interactive-primary-text)',
      '--warning-strong': 'var(--sl-semantic-warning-text)',
      '--warning-muted': 'var(--sl-semantic-warning-border)',
      '--warning-soft': 'var(--sl-semantic-warning-bg)',
      '--warning-graphic': 'var(--sl-semantic-warning-icon)',
      '--danger': 'var(--sl-status-crashed-icon)',
      '--danger-foreground': 'var(--sl-interactive-danger-text)',
      '--danger-strong': 'var(--sl-status-crashed-text)',
      '--danger-muted': 'var(--sl-status-crashed-border)',
      '--danger-soft': 'var(--sl-status-crashed-bg)',
    }],
    ['Inactive and presence', {
      '--inactive': 'var(--sl-neutral-500)',
      '--inactive-foreground': 'var(--sl-text-default)',
      '--inactive-soft': 'var(--sl-surface-inset)',
      '--presence-online': 'var(--sl-status-finished-icon)',
      '--presence-offline': 'var(--sl-neutral-500)',
      '--presence-external': 'var(--sl-semantic-info-icon)',
      '--presence-error': 'var(--sl-semantic-warning-icon)',
      '--read-mark': 'var(--sl-status-finished-icon)',
    }],
  ];

  for (const stop of [50, 100, 200, 300, 500, 600, 700, 800, 900, 950]) {
    lines.push(`  --brand-${stop}: var(--sl-brand-${stop});`);
    lines.push(`  --attention-${stop}: var(--sl-brand-${stop});`);
  }

  for (const [label, aliases] of groups) {
    lines.push('', `  /* ${label} */`);
    for (const [name, value] of Object.entries(aliases)) {
      lines.push(`  ${name}: ${value};`);
    }
  }
  lines.push('}', '');

  lines.push('/* A solid selected sticker uses the inverse of its neutral accent, so');
  lines.push(' * near-black light and near-white dark selections both keep readable type. */');
  lines.push('[data-active] {');
  lines.push('  --sticker-ink: var(--sl-text-inverse);');
  lines.push('  --sticker-medium: color-mix(in srgb, var(--sl-text-inverse) 10%, transparent);');
  lines.push('}', '');

  lines.push('/* raft-ui marks a checked SegmentedControl item with data-checked, not data-active;');
  lines.push(' * Its selected sticker is the same neutral selection, so it needs the same inverse ink.');
  lines.push(' * Found by the showcase site\'s example toolbar (the "Page" label was ink on ink). */');
  lines.push('[data-slot="segmented-control-item"][data-checked] {');
  lines.push('  --sticker-ink: var(--sl-text-inverse);');
  lines.push('  --sticker-medium: color-mix(in srgb, var(--sl-text-inverse) 10%, transparent);');
  lines.push('}', '');

  lines.push('/* Table selection is UI state, not an information banner. Keep info-soft');
  lines.push(' * blue elsewhere, but make selected rows neutral in this local scope. */');
  lines.push('table tr[aria-selected="true"],');
  lines.push('table tr[data-selected="true"] {');
  lines.push('  --info-soft: var(--sl-surface-inset);');
  lines.push('}', '');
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

  // A local Boring light island can sit below a dark root. Boring's own values
  // are repeated on [data-theme="boring"] below; reset the inherited foundation
  // dark values too, without duplicating tokens that are identical in both modes.
  const inheritedLight = all.filter(t => {
    if (t.boringValue != null) return false;
    const darkResolved = t.boringDarkValue ?? t.darkValue ?? t.value;
    return darkResolved !== t.value;
  }).map(t => ({
    ...t,
    inheritedLightValue: t.value,
  }));

  const lines = [
    '/* SwanLab Design Tokens — theme-boring.css',
    ' * Auto-generated from tokens.json (W3C DTCG modes: boring, boring-dark)',
    ' * Do not edit by hand — run `pnpm tokens:build` to regenerate',
    ' *',
    ' * Load after foundation.css. :root intentionally makes Boring Gray the',
    ' * default even when a host rewrites or removes data-theme. The explicit',
    ' * boring selector also supports a local light island below a dark root.',
    ' */',
    '',
    ':root,',
    '[data-theme="boring"] {',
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

  if (inheritedLight.length > 0) {
    lines.push('/* Foundation light values restored inside a local Boring light island.');
    lines.push(' * This prevents a dark ancestor leaking status, chart or information tokens. */');
    lines.push('[data-theme="boring"] {');
    appendTokenSections(lines, inheritedLight, 'inheritedLightValue');
    lines.push('}', '');
  }

  appendRaftCompatibility(lines);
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
