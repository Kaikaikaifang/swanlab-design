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
- `syncId`: optional product-level string shared by charts that should synchronize hover.
- `maxPoints`: renderer input budget per series. The backend contract is at most 1,500 displayed points per series; fixtures verify 1,500 → 300 sampling and the unsampled 1,500-point upper bound.
- Series colors continue to resolve through `--sl-chart-series-{1..8}`; chart identity is not a Boring theme override.

## Recharts adapter

The adapter filters non-finite values before LTTB and aligns all series into one step-indexed dataset. Every missing step is explicit `null`; `connectNulls={false}` keeps gaps rather than inventing data. A single valid point receives a visible dot.

Recharts 3.11.3 uses `ResponsiveContainer`, `syncId`, `accessibilityLayer` and disabled animation. Grid, axes, tooltip, legend and series colors consume semantic tokens. The component lazy-loads its renderer and the UI build marks `recharts` external.

The default SVG renderer remains available and is not replaced by this slice. A later default-renderer decision must be a separate PR with product-page acceptance.

## Measured acceptance

See `docs/testing.md` for the current production measurements and browser coverage. This slice passes first-paint, synchronized hover, continuous refresh, empty/single/missing data, 390px and Boring/host theme checks, so uPlot is not introduced. uPlot remains a fallback only for a future workload that fails measurement, not an alternative data model.
