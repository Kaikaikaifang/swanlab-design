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
      "50": "oklch(0.984 0.017 84.56)",
      "100": "oklch(0.975 0.027 85.64)",
      "200": "oklch(0.94 0.066 86.23)",
      "300": "oklch(0.913 0.103 88.02)",
      "400": "oklch(0.8829 0.1623 91.9)",
      "500": "oklch(0.759 0.155 92.93)",
      "600": "oklch(0.637 0.13 92.64)",
      "700": "oklch(0.508 0.104 92.9)",
      "800": "oklch(0.388 0.08 93.41)",
      "900": "oklch(0.26 0.053 92.86)",
      "950": "oklch(0.199 0.041 93.21)",
    },
    neutral: {
      "50": "#fafaf9",
      "100": "#f5f5f4",
      "200": "#e7e5e4",
      "300": "#d6d3d1",
      "400": "#a8a29e",
      "500": "#78716c",
      "600": "#57534e",
      "700": "#44403c",
      "800": "#292524",
      "900": "#1c1917",
      "950": "#0c0a09",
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
        bg: "#f5f5f4",
        text: "#57534e",
        border: "#d6d3d1",
        icon: "#a8a29e",
      },
      pending: {
        bg: "#f5f5f4",
        text: "#57534e",
        border: "#d6d3d1",
        icon: "#a8a29e",
      },
      deleted: {
        bg: "#fafaf9",
        text: "#78716c",
        border: "#e7e5e4",
        icon: "#d6d3d1",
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
      raised: "#fafaf9",
      overlay: "#ffffff",
      inset: "#f5f5f4",
    },
    text: {
      default: "#1c1917",
      muted: "#78716c",
      disabled: "#a8a29e",
      inverse: "#ffffff",
    },
    border: {
      default: "#e7e5e4",
      strong: "#a8a29e",
      subtle: "#f5f5f4",
    },
    interactive: {
      primary: {
        bg: "oklch(0.8829 0.1623 91.9)",
        text: "#1c1917",
        border: "oklch(0.637 0.13 92.64)",
      },
      secondary: {
        bg: "#f5f5f4",
        text: "#44403c",
        border: "#d6d3d1",
      },
      ghost: {
        bg: "transparent",
        text: "#44403c",
        border: "transparent",
      },
      danger: {
        bg: "#ef4444",
        text: "#ffffff",
        border: "#dc2626",
      },
    },
    accent: {
      strong: "oklch(0.637 0.13 92.64)",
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
        bg: "#f5f5f4",
        text: "#78716c",
        icon: "#a8a29e",
      },
    },
    chart: {
      series: {
        "1": "#2563eb",
        "2": "#16a34a",
        "3": "#d97706",
        "4": "#dc2626",
        "5": "#9333ea",
        "6": "#0891b2",
        "7": "#ec4899",
        "8": "#65a30d",
      },
      grid: {
        line: "#e7e5e4",
      },
      axis: {
        label: "#78716c",
      },
      tooltip: {
        bg: "#292524",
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
    sans: ["Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
    mono: ["Space Mono", "ui-monospace", "SFMono-Regular", "monospace"],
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
        bg: "#292524",
        text: "#a8a29e",
        border: "#44403c",
        icon: "#78716c",
      },
      pending: {
        bg: "#292524",
        text: "#a8a29e",
        border: "#44403c",
        icon: "#78716c",
      },
      deleted: {
        bg: "#1c1917",
        text: "#57534e",
        border: "#292524",
        icon: "#44403c",
      },
      failed: {
        bg: "#7f1d1d",
        text: "#fca5a5",
        border: "#b91c1c",
        icon: "#f87171",
      },
    },
    surface: {
      default: "#1c1917",
      raised: "#292524",
      overlay: "#292524",
      inset: "#0c0a09",
    },
    text: {
      default: "#fafaf9",
      muted: "#a8a29e",
      disabled: "#57534e",
      inverse: "#1c1917",
    },
    border: {
      default: "#44403c",
      strong: "#78716c",
      subtle: "#292524",
    },
    interactive: {
      primary: {
        bg: "oklch(0.8829 0.1623 91.9)",
        border: "oklch(0.508 0.104 92.9)",
      },
      secondary: {
        bg: "#292524",
        text: "#e7e5e4",
        border: "#44403c",
      },
      ghost: {
        text: "#e7e5e4",
      },
      danger: {
        bg: "#dc2626",
        border: "#b91c1c",
      },
    },
    accent: {
      strong: "oklch(0.637 0.13 92.64)",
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
        bg: "#292524",
        text: "#a8a29e",
        icon: "#78716c",
      },
    },
    chart: {
      series: {
        "1": "#60a5fa",
      },
      grid: {
        line: "#44403c",
      },
      axis: {
        label: "#a8a29e",
      },
      tooltip: {
        bg: "#1c1917",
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

/** Fully resolved Boring Gray light theme; no consumer-side merge required. */
export const themeBoring = {
  color: {
    brand: {
      "50": "oklch(0.99 0 0)",
      "100": "oklch(0.975 0 0)",
      "200": "oklch(0.95 0 0)",
      "300": "oklch(0.93 0 0)",
      "400": "oklch(0.925 0 0)",
      "500": "oklch(0.70 0 0)",
      "600": "oklch(0.55 0 0)",
      "700": "oklch(0.40 0 0)",
      "800": "oklch(0.28 0 0)",
      "900": "oklch(0.20 0 0)",
      "950": "oklch(0.14 0 0)",
    },
    neutral: {
      "50": "oklch(0.99 0 0)",
      "100": "oklch(0.975 0 0)",
      "200": "oklch(0.94 0 0)",
      "300": "oklch(0.87 0 0)",
      "400": "oklch(0.70 0 0)",
      "500": "oklch(0.55 0 0)",
      "600": "oklch(0.45 0 0)",
      "700": "oklch(0.37 0 0)",
      "800": "oklch(0.26 0 0)",
      "900": "oklch(0.19 0 0)",
      "950": "oklch(0.14 0 0)",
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
        bg: "oklch(0.975 0 0)",
        text: "oklch(0.45 0 0)",
        border: "oklch(0.87 0 0)",
        icon: "oklch(0.70 0 0)",
      },
      pending: {
        bg: "oklch(0.975 0 0)",
        text: "oklch(0.45 0 0)",
        border: "oklch(0.87 0 0)",
        icon: "oklch(0.70 0 0)",
      },
      deleted: {
        bg: "oklch(0.99 0 0)",
        text: "oklch(0.55 0 0)",
        border: "oklch(0.94 0 0)",
        icon: "oklch(0.87 0 0)",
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
      raised: "oklch(0.99 0 0)",
      overlay: "#ffffff",
      inset: "oklch(0.975 0 0)",
    },
    text: {
      default: "oklch(0.14 0 0)",
      muted: "oklch(0.55 0 0)",
      disabled: "oklch(0.70 0 0)",
      inverse: "#ffffff",
    },
    border: {
      default: "oklch(0.87 0 0)",
      strong: "oklch(0.70 0 0)",
      subtle: "oklch(0.975 0 0)",
    },
    interactive: {
      primary: {
        bg: "oklch(0.925 0 0)",
        text: "oklch(0.14 0 0)",
        border: "oklch(0.20 0 0)",
      },
      secondary: {
        bg: "oklch(0.975 0 0)",
        text: "oklch(0.37 0 0)",
        border: "oklch(0.87 0 0)",
      },
      ghost: {
        bg: "transparent",
        text: "oklch(0.37 0 0)",
        border: "transparent",
      },
      danger: {
        bg: "#ef4444",
        text: "#ffffff",
        border: "#dc2626",
      },
    },
    accent: {
      strong: "oklch(0.14 0 0)",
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
        bg: "oklch(0.975 0 0)",
        text: "oklch(0.55 0 0)",
        icon: "oklch(0.70 0 0)",
      },
    },
    chart: {
      series: {
        "1": "#2563eb",
        "2": "#16a34a",
        "3": "#d97706",
        "4": "#dc2626",
        "5": "#9333ea",
        "6": "#0891b2",
        "7": "#ec4899",
        "8": "#65a30d",
      },
      grid: {
        line: "oklch(0.94 0 0)",
      },
      axis: {
        label: "oklch(0.55 0 0)",
      },
      tooltip: {
        bg: "oklch(0.19 0 0)",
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
    sans: ["Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
    mono: ["Space Mono", "ui-monospace", "SFMono-Regular", "monospace"],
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

export type ThemeBoring = typeof themeBoring

/** Fully resolved Boring Gray dark theme (default → dark → boring → boring-dark). */
export const themeBoringDark = {
  color: {
    brand: {
      "50": "oklch(0.99 0 0)",
      "100": "oklch(0.975 0 0)",
      "200": "oklch(0.95 0 0)",
      "300": "oklch(0.93 0 0)",
      "400": "oklch(0.86 0 0)",
      "500": "oklch(0.55 0 0)",
      "600": "oklch(0.40 0 0)",
      "700": "oklch(0.40 0 0)",
      "800": "oklch(0.28 0 0)",
      "900": "oklch(0.20 0 0)",
      "950": "oklch(0.14 0 0)",
    },
    neutral: {
      "50": "oklch(0.99 0 0)",
      "100": "oklch(0.975 0 0)",
      "200": "oklch(0.94 0 0)",
      "300": "oklch(0.87 0 0)",
      "400": "oklch(0.70 0 0)",
      "500": "oklch(0.55 0 0)",
      "600": "oklch(0.45 0 0)",
      "700": "oklch(0.37 0 0)",
      "800": "oklch(0.26 0 0)",
      "900": "oklch(0.19 0 0)",
      "950": "oklch(0.14 0 0)",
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
        bg: "oklch(0.26 0 0)",
        text: "oklch(0.70 0 0)",
        border: "oklch(0.37 0 0)",
        icon: "oklch(0.55 0 0)",
      },
      pending: {
        bg: "oklch(0.26 0 0)",
        text: "oklch(0.70 0 0)",
        border: "oklch(0.37 0 0)",
        icon: "oklch(0.55 0 0)",
      },
      deleted: {
        bg: "oklch(0.19 0 0)",
        text: "oklch(0.45 0 0)",
        border: "oklch(0.26 0 0)",
        icon: "oklch(0.37 0 0)",
      },
      failed: {
        bg: "#7f1d1d",
        text: "#fca5a5",
        border: "#b91c1c",
        icon: "#f87171",
      },
    },
    surface: {
      default: "oklch(0.235 0 0)",
      raised: "oklch(0.26 0 0)",
      overlay: "oklch(0.28 0 0)",
      inset: "oklch(0.19 0 0)",
    },
    text: {
      default: "oklch(0.93 0 0)",
      muted: "oklch(0.70 0 0)",
      disabled: "oklch(0.45 0 0)",
      inverse: "oklch(0.14 0 0)",
    },
    border: {
      default: "oklch(0.37 0 0)",
      strong: "oklch(0.55 0 0)",
      subtle: "oklch(0.26 0 0)",
    },
    interactive: {
      primary: {
        bg: "oklch(0.86 0 0)",
        text: "oklch(0.14 0 0)",
        border: "oklch(0.70 0 0)",
      },
      secondary: {
        bg: "oklch(0.26 0 0)",
        text: "oklch(0.87 0 0)",
        border: "oklch(0.37 0 0)",
      },
      ghost: {
        bg: "transparent",
        text: "oklch(0.87 0 0)",
        border: "transparent",
      },
      danger: {
        bg: "#dc2626",
        text: "#ffffff",
        border: "#b91c1c",
      },
    },
    accent: {
      strong: "oklch(0.93 0 0)",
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
        bg: "oklch(0.26 0 0)",
        text: "oklch(0.70 0 0)",
        icon: "oklch(0.55 0 0)",
      },
    },
    chart: {
      series: {
        "1": "#60a5fa",
        "2": "#16a34a",
        "3": "#d97706",
        "4": "#dc2626",
        "5": "#9333ea",
        "6": "#0891b2",
        "7": "#ec4899",
        "8": "#65a30d",
      },
      grid: {
        line: "oklch(0.37 0 0)",
      },
      axis: {
        label: "oklch(0.70 0 0)",
      },
      tooltip: {
        bg: "oklch(0.14 0 0)",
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
  number: {
    chart: {
      downsample: {
        threshold: 500,
      },
    },
  },
  fontFamily: {
    sans: ["Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
    mono: ["Space Mono", "ui-monospace", "SFMono-Regular", "monospace"],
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

export type ThemeBoringDark = typeof themeBoringDark
