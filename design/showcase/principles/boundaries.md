---
title: 边界
summary: 常规组件一律复用 raft-ui，SwanLab 只自研图表和表格；不复制旧 UI；数据层稳定，渲染器可换。
order: 3
---

一个设计系统最容易犯的错，是把别的系统已经做好的东西再做一遍，再把旧界面照搬一遍。SwanLab 的边界写在这里，组件页上的「取舍」标签都从它推出来。

## 一、常规组件复用 raft-ui

2026-12-01 定下：**常规组件一律复用 raft-ui；SwanLab 仅图表和表格自研或扩展。** 不造替代的核心组件，不为正在迁移的组件重复写测试；测试投资放在图表、Table 的数据扩展和 token 契约上。

| 需要 | 来源 | 本站的角色 |
|---|---|---|
| Button、Tabs、Table、Input、InputGroup、Checkbox、Dialog… | `@botiverse/raft-ui` | 组件页标「对照参考」：讲清与自建旧版的差别，推荐用 raft-ui |
| StatusBadge、PaginationBar、ChartPanel、LineChart、Section、EmptyState、Skeleton、ResizableOverlay | `@swanlab/ui` | 组件页标「产品在用」：用途、live 示例、规则 |
| LineChart 的 Recharts 渲染器 | `@swanlab/ui`（opt-in） | 标「实验」：显式开启，默认仍是 SVG |

## 二、不复制旧 UI

「不复制旧 UI」不是口号，有三条可检查的规则：

- **页面由设计系统原语加产品状态规则组成，不是旧布局的复刻。** 实验列表页的契约写明「使用设计系统原语与产品状态规则，不复制 legacy Cloud 布局」：行是 `StatusBadge` + 名称 + 时间，分页是受控的 `PaginationBar`，筛选和页码进 URL。
- **状态先于样式。** loading / empty / error / ready 是互相排斥的呈现，先决定是哪一种，再谈颜色；错误不能掉进空态，加载不能是整屏转圈。
- **字符不是图标。** 图标走 Lucide 基线（见[图标](/foundations/icons)）；还在用字符或 emoji 占位的组件会被标出来，而不是被当成范本。

```do
**在旧页面里先找设计系统原语**：状态用 `StatusBadge`，分页用 `PaginationBar`，分区用 `Section`；缺的原语另开卡补，而不是在页面里手写一个。
```

```dont
**把旧 Cloud 的列表布局、配色或字符图标搬进新页面。** 复制的是问题，不是解决方案；它会让下一次迁移再付一遍成本。
```

## 三、数据层稳定，渲染器可换

图表的数据契约（`MetricSeries`、`MetricPoint`、`lttb`）与渲染器无关。SVG 是默认渲染器，Recharts 是可替换的 opt-in 渲染器，uPlot 只是实测性能不达标时的备选，不是第二套数据模型。每系列最多 1,500 个点，采样在渲染前完成；不引入 ECharts，不扩展自定义 SVG 的交互。

```example
line-chart/two-series
```

相关：[为什么是 Boring Gray](/principles/why-boring)、[图表 · 采样](/charts/sampling)、[组件索引](/components)。
