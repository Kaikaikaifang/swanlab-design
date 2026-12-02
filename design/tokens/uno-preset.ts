import type { Preset } from 'unocss'

/**
 * SwanLab UnoCSS Preset
 *
 * Maps the SwanLab design token system (tokens.json / foundation.css)
 * into UnoCSS utility classes and shortcuts.
 *
 * Usage:
 *   import presetSwanLab from '@swanlab/design/uno-preset'
 *   // unocss.config.ts
 *   export default defineConfig({ presets: [presetUno(), presetSwanLab()] })
 */

export default function presetSwanLab(): Preset {
  return {
    name: 'preset-swanlab',

    theme: {
      colors: {
        brand: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        neutral: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        // Status tokens — reference CSS vars so dark-mode overrides propagate
        status: {
          running:  { bg: 'var(--sl-status-running-bg)',  text: 'var(--sl-status-running-text)',  border: 'var(--sl-status-running-border)',  icon: 'var(--sl-status-running-icon)'  },
          finished: { bg: 'var(--sl-status-finished-bg)', text: 'var(--sl-status-finished-text)', border: 'var(--sl-status-finished-border)', icon: 'var(--sl-status-finished-icon)' },
          crashed:  { bg: 'var(--sl-status-crashed-bg)',  text: 'var(--sl-status-crashed-text)',  border: 'var(--sl-status-crashed-border)',  icon: 'var(--sl-status-crashed-icon)'  },
          stopped:  { bg: 'var(--sl-status-stopped-bg)',  text: 'var(--sl-status-stopped-text)',  border: 'var(--sl-status-stopped-border)',  icon: 'var(--sl-status-stopped-icon)'  },
          archived: { bg: 'var(--sl-status-archived-bg)', text: 'var(--sl-status-archived-text)', border: 'var(--sl-status-archived-border)', icon: 'var(--sl-status-archived-icon)' },
          pending:  { bg: 'var(--sl-status-pending-bg)',  text: 'var(--sl-status-pending-text)',  border: 'var(--sl-status-pending-border)',  icon: 'var(--sl-status-pending-icon)'  },
          deleted:  { bg: 'var(--sl-status-deleted-bg)',  text: 'var(--sl-status-deleted-text)',  border: 'var(--sl-status-deleted-border)',  icon: 'var(--sl-status-deleted-icon)'  },
          failed:   { bg: 'var(--sl-status-failed-bg)',   text: 'var(--sl-status-failed-text)',   border: 'var(--sl-status-failed-border)',   icon: 'var(--sl-status-failed-icon)'   },
        },
        freshness: {
          live:     { bg: 'var(--sl-freshness-live-bg)',     text: 'var(--sl-freshness-live-text)',     icon: 'var(--sl-freshness-live-icon)'     },
          updating: { bg: 'var(--sl-freshness-updating-bg)', text: 'var(--sl-freshness-updating-text)', icon: 'var(--sl-freshness-updating-icon)' },
          stale:    { bg: 'var(--sl-freshness-stale-bg)',    text: 'var(--sl-freshness-stale-text)',    icon: 'var(--sl-freshness-stale-icon)'    },
        },
        surface: {
          default: 'var(--sl-surface-default)',
          raised:  'var(--sl-surface-raised)',
          overlay: 'var(--sl-surface-overlay)',
          inset:   'var(--sl-surface-inset)',
        },
        text: {
          default:  'var(--sl-text-default)',
          muted:    'var(--sl-text-muted)',
          disabled: 'var(--sl-text-disabled)',
          inverse:  'var(--sl-text-inverse)',
        },
        border: {
          default: 'var(--sl-border-default)',
          strong:  'var(--sl-border-strong)',
          subtle:  'var(--sl-border-subtle)',
        },
        chart: {
          series1: 'var(--sl-chart-series-1)',
          series2: 'var(--sl-chart-series-2)',
          series3: 'var(--sl-chart-series-3)',
          series4: 'var(--sl-chart-series-4)',
          series5: 'var(--sl-chart-series-5)',
          series6: 'var(--sl-chart-series-6)',
          series7: 'var(--sl-chart-series-7)',
          series8: 'var(--sl-chart-series-8)',
        },
      },

      // Fonts follow the token layer (tokens.json → --sl-font-*), like every colour here.
      fontFamily: {
        sans: 'var(--sl-font-sans)',
        mono: 'var(--sl-font-mono)',
      },

      fontSize: {
        xs:   ['12px', { 'line-height': '1.5' }],
        sm:   ['14px', { 'line-height': '1.5' }],
        base: ['16px', { 'line-height': '1.5' }],
        lg:   ['18px', { 'line-height': '1.375' }],
        xl:   ['20px', { 'line-height': '1.375' }],
        '2xl': ['24px', { 'line-height': '1.25' }],
        '3xl': ['28px', { 'line-height': '1.25' }],
        '4xl': ['32px', { 'line-height': '1.25' }],
        '5xl': ['36px', { 'line-height': '1.25' }],
      },

      fontWeight: {
        normal:   '400',
        medium:   '500',
        semibold: '600',
        bold:     '700',
      },

      lineHeight: {
        tight:   '1.25',
        snug:    '1.375',
        normal:  '1.5',
        relaxed: '1.625',
      },

      spacing: {
        '0':   '0px',
        '0.5': '2px',
        '1':   '4px',
        '1.5': '6px',
        '2':   '8px',
        '3':   '12px',
        '4':   '16px',
        '5':   '20px',
        '6':   '24px',
        '8':   '32px',
        '10':  '40px',
        '12':  '48px',
        '16':  '64px',
        '20':  '80px',
        '24':  '96px',
      },

      borderRadius: {
        none: '0px',
        sm:   '2px',
        md:   '6px',
        lg:   '8px',
        xl:   '12px',
        full: '9999px',
      },

      boxShadow: {
        none: 'none',
        sm:   '0 1px 2px 0 rgba(0,0,0,0.05)',
        md:   '0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -1px rgba(0,0,0,0.06)',
        lg:   '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.05)',
        xl:   '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
      },

      transitionDuration: {
        fast:   '100ms',
        base:   '150ms',
        slow:   '250ms',
        slower: '350ms',
      },

      transitionTimingFunction: {
        'ease-in':     'cubic-bezier(0.4,0,1,1)',
        'ease-out':    'cubic-bezier(0,0,0.2,1)',
        'ease-in-out': 'cubic-bezier(0.4,0,0.2,1)',
        'spring':      'cubic-bezier(0.34,1.56,0.64,1)',
      },

      zIndex: {
        base:     '0',
        dropdown: '1000',
        sticky:   '1100',
        overlay:  '1200',
        modal:    '1300',
        popover:  '1400',
        toast:    '1500',
        tooltip:  '1600',
      },
    },

    shortcuts: [
      // ── Status badges ────────────────────────────────────────────
      // Apply all three status token dimensions at once as an inline badge
      ['sl-status-running',  'bg-[var(--sl-status-running-bg)]  text-[var(--sl-status-running-text)]  border-[var(--sl-status-running-border)]  border'],
      ['sl-status-finished', 'bg-[var(--sl-status-finished-bg)] text-[var(--sl-status-finished-text)] border-[var(--sl-status-finished-border)] border'],
      ['sl-status-crashed',  'bg-[var(--sl-status-crashed-bg)]  text-[var(--sl-status-crashed-text)]  border-[var(--sl-status-crashed-border)]  border'],
      ['sl-status-stopped',  'bg-[var(--sl-status-stopped-bg)]  text-[var(--sl-status-stopped-text)]  border-[var(--sl-status-stopped-border)]  border'],
      ['sl-status-archived', 'bg-[var(--sl-status-archived-bg)] text-[var(--sl-status-archived-text)] border-[var(--sl-status-archived-border)] border'],
      ['sl-status-pending',  'bg-[var(--sl-status-pending-bg)]  text-[var(--sl-status-pending-text)]  border-[var(--sl-status-pending-border)]  border'],
      ['sl-status-deleted',  'bg-[var(--sl-status-deleted-bg)]  text-[var(--sl-status-deleted-text)]  border-[var(--sl-status-deleted-border)]  border'],
      ['sl-status-failed',   'bg-[var(--sl-status-failed-bg)]   text-[var(--sl-status-failed-text)]   border-[var(--sl-status-failed-border)]   border'],

      // ── Surface backgrounds ──────────────────────────────────────
      ['sl-surface-default', 'bg-[var(--sl-surface-default)]'],
      ['sl-surface-raised',  'bg-[var(--sl-surface-raised)]'],
      ['sl-surface-overlay', 'bg-[var(--sl-surface-overlay)]'],
      ['sl-surface-inset',   'bg-[var(--sl-surface-inset)]'],

      // ── Freshness indicators ─────────────────────────────────────
      ['sl-freshness-live',     'bg-[var(--sl-freshness-live-bg)]     text-[var(--sl-freshness-live-text)]'],
      ['sl-freshness-updating', 'bg-[var(--sl-freshness-updating-bg)] text-[var(--sl-freshness-updating-text)]'],
      ['sl-freshness-stale',    'bg-[var(--sl-freshness-stale-bg)]    text-[var(--sl-freshness-stale-text)]'],

      // ── Text colors ──────────────────────────────────────────────
      ['sl-text-default',  'text-[var(--sl-text-default)]'],
      ['sl-text-muted',    'text-[var(--sl-text-muted)]'],
      ['sl-text-disabled', 'text-[var(--sl-text-disabled)]'],
      ['sl-text-inverse',  'text-[var(--sl-text-inverse)]'],
    ],

    rules: [
      // sl-chart-series-{1..8} → stroke and fill for chart series
      [/^sl-chart-series-(\d)$/, ([, n]) => ({
        color:  `var(--sl-chart-series-${n})`,
        stroke: `var(--sl-chart-series-${n})`,
        fill:   `var(--sl-chart-series-${n})`,
      })],
    ],
  }
}
