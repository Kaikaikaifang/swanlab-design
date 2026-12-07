---
title: ChartPanel
summary: 图表卡的标题、曲线数、操作区与加载 / 错误 / 空数据外壳；图表本体由 children 组合，面板不请求数据，也不替渲染器做决定。
order: 9
status: adopted
category: charts
related: [line-chart, section]
import: import { ChartPanel } from "@swanlab/ui";
---

ChartPanel 是图表的外壳：标题与曲线数在头部，操作在右侧，body 的高度与状态覆盖层保持稳定。真正的 SVG / Recharts 图由 `children` 提供，数据请求仍属于页面。

```example
line-chart/in-panel
```

## 何时用

| 情况 | 用 |
|---|---|
| 实验详情的一张指标卡 | `ChartPanel title={metricKey} series={series}` + `LineChart` |
| 卡片需要放大、下载等动作 | `actions` 放具名图标按钮；面板处理悬停 / 聚焦可见性 |
| 请求中、失败、无 children | `loading`、`error`、空 children 分别表达 |
| 多个卡片组成一个仪表盘 | 外层用 [Section](/components/section)，不是把网格塞进 ChartPanel |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | — | `<h3>` 与 section 的 `aria-label` |
| `series` | `MetricSeries[]` | `[]` | 只用于显示「n 条曲线」；不绘制数据 |
| `loading` | `boolean` | `false` | 在 body 上显示带 `aria-live` 的加载覆盖层 |
| `error` | `string` | — | 非 loading 时显示 `role="alert"` 的错误区 |
| `actions` | `ReactNode` | — | 标题右侧操作，桌面悬停 / 聚焦出现，触屏常显 |
| `children` | `ReactNode` | — | 图表本体；缺省且非 loading / error 时显示「暂无数据」 |

## 状态不是互斥卸载

```example
chart-panel/states
```

- **loading**：覆盖层在上，children 仍挂载并保留几何与内部状态；请求失败 / 成功后必须清掉 loading。
- **error**：错误覆盖层在上，children 不会被面板卸载。调用方若不能把旧曲线当作有效数据，应在错误时更换 children 或传入空 children。
- **empty**：只有「非 loading + 非 error + 无 children」才出现；没有 series 但仍有 children 时，由图表自己的空态决定。「暂无数据」用 muted 文字色，在面板表面上的对比度 ≥ 4.5:1——它是读者要读的信息，不是禁用文字。
- 面板不执行请求，因此「请求失败后停在 loading」或「错误落到暂无数据」都是调用方状态机错误，不能靠面板兜底。

## 操作与无障碍

- 外层是具名 `<section>`，标题是 `<h3>`；错误用 `role="alert"`，加载区用 `aria-live="polite"`。
- actions 在 `:hover` 与 `:focus-within` 时出现，触屏媒体查询下常显。每个纯图标按钮仍需自己的 `aria-label`，例如「放大：train/loss」；不要依赖 hover 才能触达。
- 面板不保证图表可访问性：坐标、tooltip、数据替代与键盘行为由所选渲染器负责。

```do
**用面板管外壳，用 children 管图表**：请求状态由页面明确传入，actions 使用具名图标按钮。
```

```dont
**让 ChartPanel 发请求，或错误时仍把旧曲线当新结果。** 数据状态与陈旧内容处理都属于调用方。
```

相关：[LineChart](/components/line-chart)、[Section](/components/section)、[EmptyState](/components/empty-state)、[图表 · 采样](/charts/sampling)。
