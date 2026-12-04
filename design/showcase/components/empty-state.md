---
title: EmptyState
summary: 区分「这个对象本来没有数据」与「当前搜索 / 筛选没有结果」；标题、说明与下一步都可组合，请求失败不能落进这两种空态。
order: 6
status: adopted
category: feedback
related: [status-badge, chart-panel]
import: import { EmptyState } from "@swanlab/ui";
---

空态回答「现在没有东西可看，接下来怎么办」。EmptyState 只负责这段表达，不负责请求、重试或清空条件；调用方必须先说清是哪一种空。

```example
empty-state/variants
```

## 何时用

| 情况 | 用 |
|---|---|
| 指标从来没有数据点 | `variant="no-data"`，默认「暂无数据」 |
| 项目还没有实验 / 图表分区 | `no-data` + 创建或连接数据的动作 |
| 非空列表被搜索 / 筛选成 0 条 | `variant="no-results"`，保留查询并提供清除入口 |
| 请求失败、超时、无权限 | **不用这两种变体**；显示错误说明与重试 / 权限动作 |
| 正在请求 | 不用空态；用 [Skeleton](/components/skeleton) 或局部忙碌态 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `no-data \| no-results` | `no-data` | 决定默认标题、说明与视觉图标 |
| `title` | `string` | 随 variant | 覆盖默认标题，保持具体 |
| `description` | `string` | 随 variant | 解释原因与下一步，不写模糊「出错了」 |
| `action` | `ReactNode` | — | 可选 CTA；创建、清搜索等动作由调用方实现 |
| `className` | `string` | `''` | 布局扩展 |

## 状态边界

- **项目为空**与**搜索无结果**不能共用一句「暂无数据」：后者必须保留搜索上下文，否则用户会误以为实验从未创建。
- **失败不是空**：错误区域与空态要互斥；请求失败后不能既显示错误又落到「没有结果」。
- 空结果的 `pages=0 / total=0` 仍遵守分页契约，不能伪造第 1 页；分页条可以隐藏，也可以只显示共 0 条。
- 当前没有 `error` variant。错误由 [ChartPanel](/components/chart-panel) 的 `error` 或页面自己的错误区域承担，不把 `no-data` 改名后当成通用错误组件。

## 无障碍与图标现状

外层是 `role="status"`，标题和说明都是文本；动作使用原生按钮或链接。no-data 使用 Lucide ChartNoAxesColumn，no-results 使用 Search，图标装饰性隐藏、`currentColor` 并继承 muted 文本色，符合[图标基线](/foundations/icons)。

```do
**让空态贴近原因与动作**：搜索无结果时保留查询，并用「清除搜索」返回第 1 页。
```

```dont
**把请求失败显示成「暂无数据」，或在整个页面只放一个图标。** 错误、空数据和加载必须是可区分的状态。
```

相关：[StatusBadge](/components/status-badge)、[ChartPanel](/components/chart-panel)、[模式 · 实验列表](/patterns/experiment-list)。
