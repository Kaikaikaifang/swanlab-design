/* SwanLab Design Tokens — theme.generated.ts
 * Auto-generated from tokens.json (W3C DTCG)
 * Do not edit by hand — run `pnpm tokens:build:rn` to regenerate
 */

/**
 * Light-mode design token values for React Native.
 *
 * Values are raw primitives ready for use in StyleSheet.create():
 *   - colors          → hex string        theme.color.brand["500"]
 *   - px dimensions   → unitless number   theme.fontSize["2xs"]  // 10
 *   - durations       → milliseconds      theme.duration.fast    // 100
 *   - easing curves   → number[4] tuple   theme.easing["ease-in"]
 *   - font families   → string[]          theme.fontFamily.sans
 */
export const theme = {
  color: {
    brand: {
      "50": "#f5f3ff",
      "100": "#ede9fe",
      "200": "#ddd6fe",
      "300": "#c4b5fd",
      "400": "#a78bfa",
      "500": "#8b5cf6",
      "600": "#7c3aed",
      "700": "#6d28d9",
      "800": "#5b21b6",
      "900": "#4c1d95",
      "950": "#2e1065",
    },
    neutral: {
      "50": "#f8fafc",
      "100": "#f1f5f9",
      "200": "#e2e8f0",
      "300": "#cbd5e1",
      "400": "#94a3b8",
      "500": "#64748b",
      "600": "#475569",
      "700": "#334155",
      "800": "#1e293b",
      "900": "#0f172a",
      "950": "#020617",
    },
    blue: {
      "50": "#eff6ff",
      "100": "#dbeafe",
      "200": "#bfdbfe",
      "300": "#93c5fd",
      "400": "#60a5fa",
      "500": "#3b82f6",
      "600": "#2563eb",
      "700": "#1d4ed8",
      "800": "#1e40af",
      "900": "#1e3a8a",
    },
    emerald: {
      "50": "#ecfdf5",
      "100": "#d1fae5",
      "200": "#a7f3d0",
      "300": "#6ee7b7",
      "400": "#34d399",
      "500": "#10b981",
      "600": "#059669",
      "700": "#047857",
      "800": "#065f46",
      "900": "#064e3b",
    },
    red: {
      "50": "#fef2f2",
      "100": "#fee2e2",
      "200": "#fecaca",
      "300": "#fca5a5",
      "400": "#f87171",
      "500": "#ef4444",
      "600": "#dc2626",
      "700": "#b91c1c",
      "800": "#991b1b",
      "900": "#7f1d1d",
    },
    amber: {
      "50": "#fffbeb",
      "100": "#fef3c7",
      "200": "#fde68a",
      "300": "#fcd34d",
      "400": "#fbbf24",
      "500": "#f59e0b",
      "600": "#d97706",
      "700": "#b45309",
      "800": "#92400e",
      "900": "#78350f",
    },
    status: {
      running: {
        bg: "#dbeafe",
        text: "#1d4ed8",
        border: "#93c5fd",
        icon: "#3b82f6",
      },
      finished: {
        bg: "#d1fae5",
        text: "#047857",
        border: "#6ee7b7",
        icon: "#10b981",
      },
      crashed: {
        bg: "#fee2e2",
        text: "#b91c1c",
        border: "#fca5a5",
        icon: "#ef4444",
      },
      stopped: {
        bg: "#fef3c7",
        text: "#b45309",
        border: "#fcd34d",
        icon: "#f59e0b",
      },
      archived: {
        bg: "#f1f5f9",
        text: "#475569",
        border: "#cbd5e1",
        icon: "#94a3b8",
      },
      pending: {
        bg: "#f1f5f9",
        text: "#475569",
        border: "#cbd5e1",
        icon: "#94a3b8",
      },
      deleted: {
        bg: "#f8fafc",
        text: "#64748b",
        border: "#e2e8f0",
        icon: "#cbd5e1",
      },
      failed: {
        bg: "#fee2e2",
        text: "#b91c1c",
        border: "#fca5a5",
        icon: "#ef4444",
      },
    },
    surface: {
      default: "#ffffff",
      raised: "#f8fafc",
      overlay: "#ffffff",
      inset: "#f1f5f9",
    },
    text: {
      default: "#0f172a",
      muted: "#64748b",
      disabled: "#94a3b8",
      inverse: "#ffffff",
    },
    border: {
      default: "#e2e8f0",
      strong: "#94a3b8",
      subtle: "#f1f5f9",
    },
    interactive: {
      primary: {
        bg: "#7c3aed",
        text: "#ffffff",
        border: "#6d28d9",
      },
      secondary: {
        bg: "#f1f5f9",
        text: "#334155",
        border: "#cbd5e1",
      },
      ghost: {
        bg: "transparent",
        text: "#334155",
        border: "transparent",
      },
      danger: {
        bg: "#ef4444",
        text: "#ffffff",
        border: "#dc2626",
      },
    },
    freshness: {
      live: {
        bg: "#d1fae5",
        text: "#047857",
        icon: "#10b981",
      },
      updating: {
        bg: "#dbeafe",
        text: "#1d4ed8",
        icon: "#3b82f6",
      },
      stale: {
        bg: "#f1f5f9",
        text: "#64748b",
        icon: "#94a3b8",
      },
    },
    chart: {
      series: {
        "1": "#7c3aed",
        "2": "#3b82f6",
        "3": "#059669",
        "4": "#d97706",
        "5": "#ef4444",
        "6": "#ec4899",
        "7": "#0891b2",
        "8": "#65a30d",
      },
      grid: {
        line: "#e2e8f0",
      },
      axis: {
        label: "#64748b",
      },
      tooltip: {
        bg: "#1e293b",
      },
    },
    semantic: {
      warning: {
        bg: "#fef3c7",
        text: "#b45309",
        border: "#fcd34d",
        icon: "#f59e0b",
      },
      info: {
        bg: "#dbeafe",
        text: "#1d4ed8",
        border: "#93c5fd",
        icon: "#3b82f6",
      },
    },
  },
  number: {
    chart: {
      downsample: {
        threshold: 500,
      },
    },
  },
  fontFamily: {
    sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
    mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
  },
  fontSize: {
    "2xs": 10,
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 32,
    "5xl": 36,
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
  },
  letterSpacing: {
    tight: "-0.025em",
    normal: "0em",
    wide: "0.025em",
  },
  spacing: {
    "0": 0,
    "1": 4,
    "2": 8,
    "3": 12,
    "4": 16,
    "5": 20,
    "6": 24,
    "8": 32,
    "10": 40,
    "12": 48,
    "16": 64,
    "20": 80,
    "24": 96,
    "0.5": 2,
    "1.5": 6,
  },
  borderRadius: {
    none: 0,
    sm: 2,
    md: 6,
    lg: 8,
    xl: 12,
    full: 9999,
  },
  shadow: {
    none: "none",
    sm: "0 1px 2px 0 rgba(0,0,0,0.05)",
    md: "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -1px rgba(0,0,0,0.06)",
    lg: "0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.05)",
    xl: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)",
  },
  duration: {
    fast: 100,
    base: 150,
    slow: 250,
    slower: 350,
  },
  easing: {
    "ease-in": [0.4, 0, 1, 1],
    "ease-out": [0, 0, 0.2, 1],
    "ease-in-out": [0.4, 0, 0.2, 1],
    spring: [0.34, 1.56, 0.64, 1],
  },
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    overlay: 1200,
    modal: 1300,
    popover: 1400,
    toast: 1500,
    tooltip: 1600,
  },
} as const

/** Inferred type of the full light theme object. */
export type Theme = typeof theme

/**
 * Dark-mode overrides.
 * Contains only the tokens that differ from light mode.
 * Merge with `theme` using your preferred deep-merge utility.
 */
export const themeDark = {
  color: {
    status: {
      running: {
        bg: "#1e3a8a",
        text: "#93c5fd",
        border: "#1d4ed8",
        icon: "#60a5fa",
      },
      finished: {
        bg: "#064e3b",
        text: "#6ee7b7",
        border: "#047857",
        icon: "#34d399",
      },
      crashed: {
        bg: "#7f1d1d",
        text: "#fca5a5",
        border: "#b91c1c",
        icon: "#f87171",
      },
      stopped: {
        bg: "#78350f",
        text: "#fcd34d",
        border: "#b45309",
        icon: "#fbbf24",
      },
      archived: {
        bg: "#1e293b",
        text: "#94a3b8",
        border: "#334155",
        icon: "#64748b",
      },
      pending: {
        bg: "#1e293b",
        text: "#94a3b8",
        border: "#334155",
        icon: "#64748b",
      },
      deleted: {
        bg: "#0f172a",
        border: "#1e293b",
        icon: "#334155",
      },
      failed: {
        bg: "#7f1d1d",
        text: "#fca5a5",
        border: "#b91c1c",
        icon: "#f87171",
      },
    },
    surface: {
      default: "#0f172a",
      raised: "#1e293b",
      overlay: "#1e293b",
      inset: "#0a1021",
    },
    text: {
      default: "#f1f5f9",
      muted: "#94a3b8",
      disabled: "#475569",
      inverse: "#0f172a",
    },
    border: {
      default: "#334155",
      strong: "#64748b",
      subtle: "#1e293b",
    },
    interactive: {
      primary: {
        bg: "#8b5cf6",
        border: "#7c3aed",
      },
      secondary: {
        bg: "#1e293b",
        text: "#e2e8f0",
        border: "#334155",
      },
      ghost: {
        text: "#e2e8f0",
      },
      danger: {
        bg: "#dc2626",
        border: "#b91c1c",
      },
    },
    freshness: {
      live: {
        bg: "#064e3b",
        text: "#6ee7b7",
        icon: "#34d399",
      },
      updating: {
        bg: "#1e3a8a",
        text: "#93c5fd",
        icon: "#60a5fa",
      },
      stale: {
        bg: "#1e293b",
        text: "#94a3b8",
        icon: "#64748b",
      },
    },
    chart: {
      series: {
        "1": "#a78bfa",
      },
      axis: {
        label: "#94a3b8",
      },
      tooltip: {
        bg: "#0f172a",
      },
    },
    semantic: {
      warning: {
        bg: "#78350f",
        text: "#fcd34d",
        border: "#b45309",
        icon: "#fbbf24",
      },
      info: {
        bg: "#1e3a8a",
        text: "#93c5fd",
        border: "#1d4ed8",
        icon: "#60a5fa",
      },
    },
  },
} as const

/** Inferred type of the dark-mode overrides (deep partial). */
export type ThemeDark = typeof themeDark
