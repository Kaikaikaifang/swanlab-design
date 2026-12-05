---
title: LineChart · Recharts 渲染器
summary: 实验性的第二渲染器：同一 MetricSeries 与采样契约，显式获得 tooltip、活动点、键盘活动层和 syncId；默认 SVG 不变，Recharts 类型不泄漏到产品 API。
order: 10
status: experimental
category: charts
related: [line-chart, chart-panel]
import: import { LineChart } from "@swanlab/ui";
---

`renderer="recharts"` 是显示层选择，不是另一套数据模型。输入仍是 `MetricSeries[]`，仍先过滤非有限值并按 `maxPoints` 采样；变化只在活动点、tooltip、图例、键盘活动层与跨图同步。默认 `renderer="svg"` 不因这页存在而改变。

```example
line-chart-recharts/interactive
```

## 无障碍摘要

与默认 SVG 共用 `ChartA11ySummary`：原始点的最大有效 step、`String(value)`、0 / 空 / 非有限值和整数量级都使用同一契约；`aria-describedby` 直接关联 Recharts 的 accessibility layer，而不是另写一套摘要。

```example
line-chart-recharts/accessibility-summary
```

这个例子复用 SVG 的末步 / 0 / 100 / 120 数据，并加入 500 与全非有限值。验收用 CDP `Accessibility.getPartialAXTree` 读取真实 Recharts AX description；Chromium AX 不等于真机读屏。

## 何时显式开启

| 情况 | 用 |
|---|---|
| 需要 hover / 键盘活动点与数值 tooltip | `renderer="recharts"` |
| 同一分区多张图按 step 同步 | 再加稳定的 [`syncId`](/charts/sync) |
| 单点也要看见 | Recharts 会画可见的点 |
| 只要静态曲线、首屏零图表库 | 保持默认 SVG |
| 需要柱状、散点、缩放刷选等全新交互 | 不在当前适配器范围，另立契约与验收 |

## 适配器保留的契约

| 层 | 规则 |
|---|---|
| 数据 | 公共类型只有 SwanLab 的 `MetricSeries`，产品拿不到 Recharts 类型 |
| 采样 | 单系列保持自己的 LTTB；多系列使用[共同 step](/charts/sampling)，预算不超、真实缺口保留 |
| 渲染 | Recharts 懒加载，UI 构建将其 external；默认 SVG 首屏不加载这块 chunk |
| 主题 | 网格、坐标、图例、系列与 tooltip 全部消费 token |
| 交互 | `accessibilityLayer`、禁用动画、`connectNulls={false}`；同步按 step 而不是行号 |

## 边界状态

- **空系列**：不画曲线与 tooltip；图例隐藏。
- **单点**：画一个可见点，不是空画布。
- **非有限值**：在采样前过滤，路径不产出 NaN。
- **缺 step**：显示该图自己的最近采样点，并明确写出请求 step 与最近 step；不插值。
- **持续刷新**：数据层与尺寸记忆不变。性能验收记录首次可见渲染，并验证 10 次 200ms 刷新没有 >500ms 长任务；未达标时才讨论 uPlot，不预设第二套数据层。

## 默认渲染器决策

这页的「实验」标签意味着**显式开启**，不是功能残缺。是否把 Recharts 改成产品全局默认，需要另一次真实产品页验收与单独 PR；本站不把可切换当成已经切换。ECharts 不在候选里，Recharts 仍是可替换的实现，而不是新的公共 API。

```do
**只为需要的图开启**：`<LineChart renderer="recharts" syncId={sectionId} series={series} />`，数据与采样保持不变。
```

```dont
**在页面里直接拼 Recharts props、引入它的类型，或未经产品验收就改全局默认。** 公共边界仍是 LineChart。
```

相关：[LineChart · SVG](/components/line-chart)、[采样](/charts/sampling)、[跨图同步](/charts/sync)、[tooltip 与窄容器](/charts/tooltip)。
