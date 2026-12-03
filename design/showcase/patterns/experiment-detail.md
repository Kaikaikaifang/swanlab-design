---
title: 实验详情
summary: 头部信息、URL 页签与分区内容组成的详情壳；图表分区与指标目录可切换，同步按分区隔离，尺寸按卡片作用域记忆，失败要结束加载并可重试。
order: 2
---

详情页复用同一批原语，不复制 legacy Cloud 布局：头部是名称、StatusBadge 与元信息；raft-ui Tabs 把卡片 / 图表 / 日志 / 存档放进 URL；内容由路由和数据源决定。

```example
patterns/experiment-detail
```

示例用「URL 状态投影」展示页签形态；真实产品中 `activeTab` 来自路径，`onValueChange` 只触发导航，`TabsPanel value={activeTab}` 与当前路由内容保持关联。

## 详情状态按请求身份收敛

- 实验、项目或重试变化就换请求 key；旧实验的结果与失败标记不能在新实验上闪一帧。
- 头部加载用骨架，头部失败显示可读错误并结束骨架；图表请求失败显示错误与重试，**不能永远停在 loading**。
- **当前差距**：头部详情失败已有「实验信息加载失败」文本，但独立重试入口仍需补齐；不能把图表卡已有重试当成头部也已经完成。
- 日志与存档也必须有加载、空、失败的可区分状态，不用「暂未实现」冒充空数据。

## 图表分区与目录

默认是**仪表盘分区**，不是一列无组织的指标。每个 Section 内是 ChartPanel + LineChart；指标目录是另一种视图，两种视图可以往返。

- 同一分区的 Recharts 图共享稳定 `syncId`；不同分区、不同实验使用不同 id，避免无关图一起动。
- 尺寸按「实验、指标 key、视图」记忆，键带布局版本；拖拽只改变显示层，不改数据、同步或渲染器。
- 默认 SVG 与显式 Recharts 使用同一 `MetricSeries` 和采样契约。切渲染器不应重置分区、卡片尺寸或请求。

## 可恢复与可访问

- 页签是 URL 状态，刷新、分享、前进 / 后退都可恢复；`TabsTab` 与 `TabsPanel` 使用同一个值。
- 实验名是列表进入详情的入口，详情内的导航不篡改列表原查询；返回时恢复列表搜索、页码与滚动。
- 错误、空态、骨架与正文不能同时互相矛盾；请求失败后没有「暂无数据」的错觉。

```do
**用 URL 管页签、用请求 key 管数据、用分区 id 管同步、用卡片作用域管尺寸。**
```

```dont
**在组件里藏一个不可分享的 activeTab，或让旧实验 / 旧请求的图表覆盖当前实验。**
```

相关：[Tabs · 对照参考](/components/tabs)、[Section](/components/section)、[ChartPanel](/components/chart-panel)、[ResizableOverlay](/components/resizable-overlay)、[跨图同步](/charts/sync)。
