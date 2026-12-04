---
title: Skeleton
summary: 用接近最终内容的几何占位表达加载；text / rect / circle 与多行 SkeletonGroup 都脱离业务数据，父级负责 aria-busy 和可访问的加载说明。
order: 7
status: adopted
category: feedback
related: [spinner, empty-state]
import: import { Skeleton, SkeletonGroup } from "@swanlab/ui";
---

Skeleton 的任务是保住布局，不是表演动画。列表行、文本行和图表块应该接近最终高度，加载完成后内容不会突然跳一截；首屏也不拿一个全屏 Spinner 代替所有结构。

```example
skeleton/loading
```

## 何时用

| 情况 | 用 |
|---|---|
| 首次进入列表 / 详情，结构已知 | 与最终行高一致的 Skeleton 行或 `SkeletonGroup` |
| 头像、状态点等圆形占位 | `variant="circle"` + 明确宽高 |
| 图表、卡片等矩形区域 | `variant="rect"` + 高度 |
| 按钮里的小动作等待 | 用 [Spinner](/components/spinner)，不是灰色矩形 |
| 搜索 / 翻页时旧内容仍可保留 | 保留旧内容并标 `aria-busy`，不要每次都回到首屏骨架 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `text \| rect \| circle` | `rect` | 几何形状 |
| `width` / `height` | `string \| number` | 随 variant | 数字按 px，字符串可为 `%` 等 CSS 尺寸 |
| `className` | `string` | `''` | 布局扩展 |
| `SkeletonGroup rows` | `number` | `3` | 预组合文本行，最后一行宽 60% |

## 加载是宿主状态

Skeleton 自身是装饰：`aria-hidden="true"`。`SkeletonGroup` 同样隐藏整组，因此**父级必须**提供 `aria-busy="true"` 和可读名称（例如「正在加载实验详情」）；视觉文字也可留在屏幕阅读器专用节点里。骨架消失后，父级再把忙碌状态切回 false。

加载、空数据和错误是互斥的当前请求状态：请求失败就结束骨架并进入错误区域，不能永远 shimmer。

## 减少动画

在 `prefers-reduced-motion: reduce` 下 shimmer 的 `animation` 为 `none`，静态几何仍保留；真正的状态继续由文本与 `aria-busy` 表达。这条媒体规则位于基础动画声明之后，浏览器验收会读取 computed `animation-name`，而不是只看源码里有没有媒体查询。

```do
**按最终结构占位**：列表用行、文本用行组、图表用矩形；父级同时维护 `aria-busy` 与加载名称。
```

```dont
**让骨架永久旋转在错误之后，或每次翻页都清空旧内容重新闪一遍。** 保留几何与可恢复的旧状态。
```

相关：[Spinner](/components/spinner)、[EmptyState](/components/empty-state)、[模式 · 实验列表](/patterns/experiment-list)。
