---
title: 组件
summary: SwanLab 自建的组件按类别列出；每页先说用途与取舍（产品在用、对照参考还是实验），再给 live 示例、何时用、无障碍与 do & don't。
order: -1
---

这里的组件分两类。**产品在用**的是 SwanLab 自己维护、swanlab-web 今天就在引入的东西：状态徽标、分页、分区、图表卡与折线图。**对照参考**的是设计系统早期自建、但产品按边界改用 raft-ui 对应物的组件（Button、Tabs）——它们留下来说清楚差别与迁移路径，不是推荐项。每页顶部的状态标签只说这一个事实。

示例块右上角的 Page / Light / Dark / Both 切换示例的主题，代码图标展开可复制的源码。普通预览的手机图标提供真实 375px 媒体查询视口；Raft artifact 的手机图标是按内容自适应的 375px 内容模型，不模拟 viewport 断点。

## 状态标签

| 标签 | 含义 |
|---|---|
| 产品在用 | swanlab-web 已从 `@swanlab/ui` 引入 |
| 对照参考 | 产品按边界改用 raft-ui 的对应物；本页用于对照与迁移 |
| 实验 | 需要显式开启（如 `renderer="recharts"`），默认不启用 |
| 内部使用 | 被其他组件内部使用，不单独面向页面 |

## 怎么选

| 需要 | 用 |
|---|---|
| 说一个实验的状态 | [StatusBadge](/components/status-badge) |
| 一列实验或指标的分页 | [PaginationBar](/components/pagination-bar)（受控；offset 或 cursor） |
| 详情页的分区与卡片网格 | [Section](/components/section) |
| 空态、加载态、图表卡 | [EmptyState](/components/empty-state)、[Skeleton](/components/skeleton)、[Spinner](/components/spinner)、[ChartPanel](/components/chart-panel) |
| 一条指标曲线 | [LineChart](/components/line-chart)（SVG 默认；[Recharts 渲染器](/components/line-chart-recharts)为实验） |
| 可拖拽改大小的浮层 | [ResizableOverlay](/components/resizable-overlay) |
| 按钮、页签、输入、表格 | raft-ui 的 Button、[Tabs](/components/tabs)、Table；本站的 Button / Tabs 页只作对照 |
