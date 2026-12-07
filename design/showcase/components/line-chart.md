---
title: LineChart
summary: 默认的 SVG 折线图：输入 MetricSeries，每系列最多 1,500 点，按 maxPoints 用 LTTB 采样后画成一条路径；颜色走图表系列 token，无第三方依赖。
order: 3
status: adopted
category: charts
related: [chart-panel, line-chart-recharts]
import: import { LineChart } from "@swanlab/ui";
---

折线图的数据契约与渲染器无关：`MetricSeries[]`（每系列一个 `key`、所属实验、一列 `{ step, value }`），采样用 `@swanlab/core` 的 `lttb`。默认渲染器是手写的 SVG——没有第三方依赖，首屏不加载任何图表库；Recharts 是可选的第二渲染器（[实验](/components/line-chart-recharts)）。

```example
line-chart/two-series
```

## 何时用

| 情况 | 用 |
|---|---|
| 一张指标卡里的曲线 | `LineChart`（SVG 默认）放在 [ChartPanel](/components/chart-panel) 的 children 槽 |
| 同一分区多张图要同步悬停、要 tooltip | `renderer="recharts"`（实验，显式开启） |
| 一张图里多条实验曲线对比 | 同一个 `series` 数组放多个实验的同一指标 |
| 超过 1,500 点 | 后端先聚合；设计系统只在 ≤ 1,500 点内采样 |
| 柱状、散点、热力图 | 不在本组件范围；另立契约，不往 SVG 里加交互 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `series` | `MetricSeries[]` | — | 每系列按顺序取 `--sl-chart-series-<n>`，超过 8 条回绕 |
| `height` | `number` | `200` | 图表高度（px） |
| `maxPoints` | `number` | `300` | 每系列的采样预算；超过才采样 |
| `showLegend` | `boolean` | `true` | 图例「实验名 · 指标键」，没有系列时不画 |
| `showGrid` | `boolean` | `true` | 水平网格线 |
| `renderer` | `svg \| recharts` | `svg` | 第二渲染器为 opt-in |
| `syncId` | `string` | — | 仅 Recharts：同 id 的图同步悬停 |

## 采样

每条曲线独立经过 `lttb(points, maxPoints)`：保留首尾点、确定性、与渲染器无关；1,500 点在 300 预算下输出 300 个顶点（其中最后一个点会重复一次，路径末尾是一段零长度线，不影响观感）。多系列共用坐标的规则见[图表 · 采样](/charts/sampling)。

## 放进图表卡

```example
line-chart/in-panel
```

`ChartPanel` 提供标题、曲线数、悬停出现的操作区和 `loading` / `error` 态，图表本身是 children：

```tsx
<ChartPanel title="train/loss" series={series} actions={<ExpandAction />}>
  <LineChart height={180} series={series} showLegend={false} />
</ChartPanel>
```

## 状态

- **空**：没有系列时不画路径，图例隐藏，容器高度保留。
- **单点**：路径只有一个顶点，SVG 上不可见；需要可见的单点请用 Recharts 渲染器（它画一个点）或在面板里说明。
- **非有限值**：`NaN` / `Infinity` 的点在采样前被过滤。

## 无障碍

SVG 是 `role="img"`、`aria-label="折线图"`，并通过 `aria-describedby` 连接视觉隐藏的逐系列摘要。每条曲线从**原始数据**读出实验 / run、指标 key、最大的有效 step 和 value；0 是有效值，空序列或全非有限值明确说「无有效数据点」。摘要不受采样预算影响。

```example
line-chart/accessibility-summary
```

这个例子有两条末步不同的曲线、真实 0 值、100 / 120 整数量级和一个空序列。数值直接保留原始有限值，不做精度或尾零压缩。验收看 Chromium 无障碍树能否回答「哪个 run 在哪一步得到多少 loss」；这不等于真机读屏已经验证，也不提供完整数据表替代。

## 数值量级

共享 `formatMetricValue` 只在**小数部分**删除尾零：100 / 120 / 500 仍是 100 / 120 / 500，不会变成 1 / 12 / 5；1.20 写成 1.2，科学计数的既有边界保持不变。摘要 PR 中的 `String(value)` 语义不改。

```example
line-chart/numeric-scale
```

同一组 100 → 500 在默认 SVG 与 Recharts 中并排展示；Y 轴刻度、Recharts tick 与 tooltip 都必须是同一量级。

```do
**每系列 ≤ 1,500 点、预算 300**：`<LineChart series={runs.map(toSeries)} />`，颜色由顺序决定。
```

## 多图共享训练步

这个例子让 loss 和 accuracy 共用步号范围，虽然两图记录的步不同。试着固定第 4 步。loss 的真实值是 0，accuracy 同步显示步号位置，读数为「此步暂无数值」。

```example
line-chart/shared-step
```

| SVG 属性 | 用法 |
|---|---|
| `stepDomain` | `readonly [min, max]`，两端均包含。多图传相同范围，让指示线按数值对齐。省略时使用当前图的观测范围。 |
| `selectedStep` | 调用方保存的已确认步，`null` 表示当前没有固定。 |
| `previewStep` | 调用方保存的预览步，`null` 表示清除预览。省略时只在当前图预览。 |
| `onPreviewStepChange` | 鼠标位置或键盘方向键改变时，传入预览步。离开绘图区或取消预览时传 `null`。 |
| `onSelectStep` | 点击、轻点、Enter 或空格确认，调用方据此更新 `selectedStep` 和读数。 |

坐标按整数训练步换算。方向键通常移动一步，配合 Shift 移动十步，Home / End 到范围两端，Esc 取消预览。选定步仍在时，预览用虚线提示。实际点按传入序列的同一步原始值定位，零值也会画点。若要让选中标记贴合每个传入的点，可将 `maxPoints` 设为传入数据的上限。

页面负责精确取数、缺值文案，以及确认后在同一个 `role="status"` 区域播报全部指标。预览期间保持该区域不变。Recharts 的 `syncId` 继续为原有 tooltip 提供同步悬停。

相关：[ChartPanel](/components/chart-panel)、[LineChart · Recharts 渲染器](/components/line-chart-recharts)、[图表 · 采样](/charts/sampling)、[ADR 0001](/about/0001-chart-series-no-dark-override)。
