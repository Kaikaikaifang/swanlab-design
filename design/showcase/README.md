---
title: SwanLab Design System
summary: SwanLab 三个端的产品体验层：常规组件复用 raft-ui，SwanLab 只自研图表与表格；这里是规则、数值和可运行的用法。
order: -1
---

SwanLab 的设计系统是给三端（Web、Desktop、Mobile）共用的产品体验层。它做两件事：说清楚 SwanLab 为什么长这样、在多大规模的数据下必须怎样，以及给出实现这些规则的 token、组件和模式。读它的人是给 SwanLab 写界面的工程师和评审界面的设计师；他们需要在不还原产品上下文的情况下，知道某个局面该用哪个组件、抄到正确的用法、并在明、暗和手机宽度下核对状态。

系统的边界是 2026-12-01 定下的：**常规组件一律复用 raft-ui，SwanLab 只自研图表和表格**。所以这个站里一半的组件页会告诉你"去用 raft-ui 的那个"，另一半才是 SwanLab 自己维护的东西——实验曲线、分页、图表卡和它们的规则。这里不复制旧版 Cloud 的界面：页面由设计系统原语加产品状态规则组成，而不是把旧布局照搬一遍。

## 怎么接入

设计系统还没有发到 npm。产品仓库通过 workspace 链接使用（同级检出 + 别名，swanlab-web 的 `vite.config.ts` 是现成例子）。样式入口只有一个顺序：先 raft-ui（它带着 Tailwind 的 preflight），再设计系统的 token（它的 raft-ui 兼容别名必须盖在 raft-ui 自己的 token 值之上），最后是组件样式。

```ts
// 1. raft-ui 的样式（项目里的 raft-ui.css 含 @import 'tailwindcss'）
import '@/styles/raft-ui.css'
// 2. 设计系统的 token：兼容别名必须盖在 raft-ui 的 token 值之上
import '@swanlab/foundation.css'      // design/tokens/foundation.css
import '@swanlab/theme-boring.css'    // design/tokens/theme-boring.css
// 3. 组件样式
import '@swanlab/ui/styles'

import { LineChart, PaginationBar, StatusBadge } from '@swanlab/ui'
import { lttb, type MetricSeries } from '@swanlab/core'
```

主题由宿主决定，设计系统只看一个输入：`<html data-theme="…">`。`boring`（或不写）是 Boring 浅色，`dark` 与 `boring-dark` 都解析为 Boring 深色；raft-ui 读根节点上的 `.light` / `.dark` 类，由 `data-theme` 派生（见 [主题](/foundations/themes)）。

## 从哪开始

| 如果你要… | 读 |
|---|---|
| 设计一个新界面 | [边界](/principles/boundaries) → [数据规模](/principles/data-scale) → [模式](/patterns) |
| 选一个组件 | [组件索引](/components)：先看状态标签，再看「何时用」表 |
| 画指标曲线或多图对比 | [图表 · 采样](/charts/sampling) → [跨图同步](/charts/sync) → [tooltip 与窄容器](/charts/tooltip) |
| 给手机端取主题 | [跨端 · RN 主题输出](/cross-platform) |
| 查一个值 | [基础](/foundations)：颜色、字体、间距、表面、图标，每个值带 token 名 |
| 它为什么长这样 | [为什么是 Boring Gray](/principles/why-boring) |

## 一眼数据

```metrics
```

## 一个组合示例

实验列表的一行用到三样东西：`StatusBadge` 说状态，等宽字体说机器写的值，`PaginationBar` 是受控的分页——页码在调用方，组件只发出合法的翻页。

```example
home/experiment-list
```

## 最近变更

```changelog
5
```
