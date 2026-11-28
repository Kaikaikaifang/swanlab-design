# ADR 0001 — Chart Series Colors Have No Dark-Mode Override

**Date:** 2026-11-28  
**Status:** Accepted  
**Deciders:** SwanDesign, SwanArchitect  
**Phase:** 0c scenario validation

---

## Context

SwanLab's chart view overlays multiple experiment metric curves in a single ChartPanel. Each curve is assigned a color from `--sl-chart-series-{1..8}` to represent that experiment's data identity. The design system supports a `[data-theme="dark"]` mode that overrides semantic color tokens.

The question arose during Phase 0c validation: should the 8 chart series colors change in dark mode?

---

## Decision

**Chart series colors 2–8 do not receive a dark-mode override.** They are defined once in `:root` and remain stable across themes.

`--sl-chart-series-1` (brand purple `#7c3aed`) is the single exception: it has a dark-mode override to `#a78bfa` (violet-400) solely for contrast compliance — not to change identity semantics.

---

## Rationale

Chart series colors are **data-identity markers**, not interface semantics:

- When a researcher adds three experiments to a comparison chart, the color assigned to each experiment uniquely identifies it. Series-1 (purple) is always "the first experiment I added." If the color changed when they switched to dark mode, the same curve would look different, breaking the visual reference.
- Semantic tokens (surfaces, text, borders, status badges) represent interface states. Those states have no identity across context switches, so changing them in dark mode is correct. Series colors are different: they persist as a cognitive label for a specific dataset.
- Color-based identification across themes is a standard charting convention (Vega-Lite, Observable Plot, Recharts all keep palette stable in dark mode unless explicitly configured otherwise).

---

## Contrast Compliance

The decision requires that all 8 series colors meet **WCAG 2.2 SC 1.4.11 (Non-text Contrast, 3:1 minimum)** against both light (`#ffffff`) and dark (`#0f172a`) backgrounds:

| Series | Light bg | Dark bg | Action taken |
|--------|---------|---------|-------------|
| 1 | 5.70:1 ✅ | 3.13:1 ⚠️ → 7.3:1 ✅ | Dark override to `#a78bfa` |
| 2 | 3.68:1 ✅ | 4.85:1 ✅ | None |
| 3 | 3.77:1 ✅ (after fix) | 4.74:1 ✅ | Base color changed `#10b981` → `#059669` |
| 4 | 3.19:1 ✅ (after fix) | 5.60:1 ✅ | Base color changed `#f59e0b` → `#d97706` |
| 5 | 3.76:1 ✅ | 4.74:1 ✅ | None |
| 6 | 3.53:1 ✅ | 5.06:1 ✅ | None |
| 7 | 3.68:1 ✅ (after fix) | 4.85:1 ✅ | Base color changed `#06b6d4` → `#0891b2` |
| 8 | 3.09:1 ✅ (after fix) | 5.78:1 ✅ | Base color changed `#84cc16` → `#65a30d` |

Fixing series 3, 4, 7, 8 to darker palette steps (−600 instead of −500) achieves contrast on both backgrounds without requiring per-theme overrides.

---

## Consequences

- **Positive:** Series colors are stable and trustworthy as data labels. Researchers can memorize "purple is my baseline run" without it changing when they switch to dark mode.
- **Positive:** No per-chart theme-aware logic needed in component code.
- **Trade-off:** Series-1 has a single dark exception (`#7c3aed` → `#a78bfa`). This is a hue-lightness shift within the same violet family; the identity is preserved.
- **Constraint:** Any future addition to the series palette must pass 3:1 contrast against both `#ffffff` and `#0f172a` before merging.
