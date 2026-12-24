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
      "50": "#fff9ed",
      "100": "#fff6e3",
      "200": "#ffe9b9",
      "300": "#ffdf91",
      "400": "#ffd440",
      "500": "#d3ad03",
      "600": "#a78802",
      "700": "#7a6300",
      "800": "#534300",
      "900": "#2d2300",
      "950": "#1c1500",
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
        bg: "#ffd440",
        text: "#1c1917",
        border: "#a78802",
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
        strong: {
          surface: "#d32f2f",
          hover: "#b91c1c",
          foreground: "#fafafa",
          text: "#b91c1c",
          border: "#b91c1c",
        },
        bg: "#d32f2f",
        text: "#fafafa",
        border: "#b91c1c",
      },
    },
    accent: {
      strong: "#a78802",
    },
    attention: {
      you: "#ffd440",
      "you-soft": "#fff0bd",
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
        text: "#fafaf9",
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
        text: "#a8a29e",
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
        bg: "#ffd440",
        border: "#7a6300",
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
        strong: {
          hover: "#dc2626",
          text: "#fca5a5",
          border: "#f87171",
        },
        border: "#f87171",
      },
    },
    accent: {
      strong: "#a78802",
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
        text: "#fafaf9",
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
      "50": "#fcfcfc",
      "100": "#f7f7f7",
      "200": "#eeeeee",
      "300": "#e8e8e8",
      "400": "#e6e6e6",
      "500": "#9e9e9e",
      "600": "#717171",
      "700": "#484848",
      "800": "#292929",
      "900": "#161616",
      "950": "#090909",
    },
    neutral: {
      "50": "#fcfcfc",
      "100": "#f7f7f7",
      "200": "#ebebeb",
      "300": "#d4d4d4",
      "400": "#9e9e9e",
      "500": "#717171",
      "600": "#555555",
      "700": "#404040",
      "800": "#242424",
      "900": "#141414",
      "950": "#090909",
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
        bg: "#f7f7f7",
        text: "#555555",
        border: "#d4d4d4",
        icon: "#9e9e9e",
      },
      pending: {
        bg: "#f7f7f7",
        text: "#555555",
        border: "#d4d4d4",
        icon: "#9e9e9e",
      },
      deleted: {
        bg: "#fcfcfc",
        text: "#717171",
        border: "#ebebeb",
        icon: "#d4d4d4",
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
      raised: "#fcfcfc",
      overlay: "#ffffff",
      inset: "#f7f7f7",
    },
    text: {
      default: "#090909",
      muted: "#717171",
      disabled: "#9e9e9e",
      inverse: "#ffffff",
    },
    border: {
      default: "#d4d4d4",
      strong: "#9e9e9e",
      subtle: "#f7f7f7",
    },
    interactive: {
      primary: {
        bg: "#e6e6e6",
        text: "#090909",
        border: "#161616",
      },
      secondary: {
        bg: "#f7f7f7",
        text: "#404040",
        border: "#d4d4d4",
      },
      ghost: {
        bg: "transparent",
        text: "#404040",
        border: "transparent",
      },
      danger: {
        strong: {
          surface: "#d32f2f",
          hover: "#b91c1c",
          foreground: "#fafafa",
          text: "#b91c1c",
          border: "#b91c1c",
        },
        bg: "#d32f2f",
        text: "#fafafa",
        border: "#b91c1c",
      },
    },
    accent: {
      strong: "#090909",
    },
    attention: {
      you: "#ffd440",
      "you-soft": "#fff0bd",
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
        bg: "#f7f7f7",
        text: "#717171",
        icon: "#9e9e9e",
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
        line: "#ebebeb",
      },
      axis: {
        label: "#717171",
      },
      tooltip: {
        bg: "#141414",
        text: "#fafaf9",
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
      "50": "#fcfcfc",
      "100": "#f7f7f7",
      "200": "#eeeeee",
      "300": "#e8e8e8",
      "400": "#d1d1d1",
      "500": "#717171",
      "600": "#484848",
      "700": "#484848",
      "800": "#292929",
      "900": "#161616",
      "950": "#090909",
    },
    neutral: {
      "50": "#fcfcfc",
      "100": "#f7f7f7",
      "200": "#ebebeb",
      "300": "#d4d4d4",
      "400": "#9e9e9e",
      "500": "#717171",
      "600": "#555555",
      "700": "#404040",
      "800": "#242424",
      "900": "#141414",
      "950": "#090909",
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
        bg: "#242424",
        text: "#9e9e9e",
        border: "#404040",
        icon: "#717171",
      },
      pending: {
        bg: "#242424",
        text: "#9e9e9e",
        border: "#404040",
        icon: "#717171",
      },
      deleted: {
        bg: "#141414",
        text: "#9e9e9e",
        border: "#242424",
        icon: "#404040",
      },
      failed: {
        bg: "#7f1d1d",
        text: "#fca5a5",
        border: "#b91c1c",
        icon: "#f87171",
      },
    },
    surface: {
      default: "#1e1e1e",
      raised: "#242424",
      overlay: "#292929",
      inset: "#141414",
    },
    text: {
      default: "#e8e8e8",
      muted: "#9e9e9e",
      disabled: "#555555",
      inverse: "#090909",
    },
    border: {
      default: "#404040",
      strong: "#717171",
      subtle: "#242424",
    },
    interactive: {
      primary: {
        bg: "#d1d1d1",
        text: "#090909",
        border: "#9e9e9e",
      },
      secondary: {
        bg: "#242424",
        text: "#d4d4d4",
        border: "#404040",
      },
      ghost: {
        bg: "transparent",
        text: "#d4d4d4",
        border: "transparent",
      },
      danger: {
        strong: {
          surface: "#d32f2f",
          hover: "#dc2626",
          foreground: "#fafafa",
          text: "#fca5a5",
          border: "#f87171",
        },
        bg: "#d32f2f",
        text: "#fafafa",
        border: "#f87171",
      },
    },
    accent: {
      strong: "#e8e8e8",
    },
    attention: {
      you: "#ffd440",
      "you-soft": "#fff0bd",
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
        bg: "#242424",
        text: "#9e9e9e",
        icon: "#717171",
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
        line: "#404040",
      },
      axis: {
        label: "#9e9e9e",
      },
      tooltip: {
        bg: "#090909",
        text: "#fafaf9",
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
