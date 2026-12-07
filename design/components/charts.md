# Chart Renderer Contract

## Stable data boundary

`@swanlab/core` owns `MetricSeries`, `MetricPoint`, `lttb`, series identity and color-index mapping. The LTTB implementation is renderer-independent and preserves the original algorithm and endpoints.

Public UI input does not include Recharts types:

```tsx
<LineChart
  series={metricSeries}
  renderer="recharts"
  syncId="experiment-dashboard"
  maxPoints={300}
/>
```

- `renderer`: `'svg' | 'recharts'`; default remains `'svg'` during the controlled migration.
- `syncId`: optional Recharts key shared by charts that synchronize hover.
- `maxPoints`: renderer input budget per series. The backend contract is at most 1,500 displayed points per series; fixtures verify 1,500 → 300 sampling and the unsampled 1,500-point upper bound.
- Series colors continue to resolve through `--sl-chart-series-{1..8}`; chart identity is not a Boring theme override.

## SVG training-step selection

Supply the same `stepDomain` to each chart and pass shared `selectedStep` and `previewStep` values. The chart reports tentative steps through `onPreviewStepChange` and confirmed steps through `onSelectStep`. Click, tap, Enter, and Space confirm a step. The horizontal position comes from the numeric step, so charts can align even when their observations have different endpoints or sampling density.

A marker dot uses the exact finite observation at that step in the series, including zero. When the input has no observation at that step, the vertical marker still locates it. The page owns exact data lookups and any combined status announcement. The chart's read-only variant uses its existing static summary.

## Recharts adapter

The adapter filters non-finite values before LTTB and aligns all series into one step-indexed dataset. Row values are the raw measurements at the chosen step, never interpolated. Every step a series has no raw point for is an explicit `null`; `connectNulls={false}` keeps such real gaps rather than inventing data. A single valid point receives a visible dot.

### Common sampling coordinates

`maxPoints` is one budget for the whole chart, not one sample per series that is merged afterwards. Merging independently sampled steps turns every step that only the other series kept into a `null`, so two complete 1,500-step curves at a budget of 300 used to render as 191 and 192 fragments.

- A chart with several series runs LTTB once over the step-merged raw points of all series, each scaled to its own value range so every series shapes the choice equally. The result is one shared step set; each series takes its raw value at those steps and is `null` only where it really has no point.
- A chart with a single series keeps its own LTTB sample, so its rows are exactly the SVG renderer's vertices.
- Consequences: complete input stays one continuous curve per series, a real gap still breaks, and no series can exceed the budget.

### Step-based synchronization

Recharts' default sync copies the hovered row *index* into the other charts, which is only right when every chart kept the same steps. With `syncId`, charts resolve the hovered **training step** against their own rows instead:

- The target has that step: both tooltips show the same step and each chart's own value.
- The target has no row for that step: it shows the nearest sampled step and names both, `step 4 · 无数据点（最近 step 2）`, so a neighbour's value is never passed off as the requested step. The earlier step wins a tie.
- The step cannot be read (for example an empty chart): the tooltip stays hidden.

Recharts 3.11.3 uses `ResponsiveContainer`, `syncId`, `accessibilityLayer` and disabled animation. Grid, axes, tooltip, legend and series colors consume semantic tokens. The component lazy-loads its renderer and the UI build marks `recharts` external.

The default SVG renderer remains available and is not replaced by this slice. A later default-renderer decision must be a separate PR with product-page acceptance.

### Axis label contrast

Axis labels are text the reader decodes, not disabled content. Both renderers draw their X and Y ticks with `color.chart.axis.label`, never `text.disabled`, and that token keeps at least 4.5:1 on the default surface and on the raised `ChartPanel` surface in every mode (thinnest: 4.59:1, default light inside a panel). `pnpm tokens:contrast` gates both pairs, and a browser test measures the real ticks of each renderer against their real surface in all four host themes.

The panel's own copy follows the same rule. `ChartPanel`'s empty message 「暂无数据」 is `color.text.muted`, never `text.disabled` (which measured 1.99–2.60:1 on the raised panel); the error copy is `status.crashed.text`. A browser test measures both on the real panel in all four host themes and keeps loading, error and empty visibly distinct.

## Measured acceptance

See `docs/testing.md` for the current production measurements and browser coverage. This slice passes first-paint, step-synchronized hover, continuous curves with real-gap breaks, continuous refresh, empty/single/missing data, 390px and Boring/host theme checks, so uPlot is not introduced. uPlot remains a fallback only for a future workload that fails measurement, not an alternative data model.
