---
title: PaginationBar
summary: 受控的分页条：offset 或 cursor 两种协议，页码在调用方；首尾页、空结果、请求中都不会发出非法翻页，窄屏下按钮保持 44px。
order: 2
status: adopted
category: data
related: [line-chart, button]
import: import { PaginationBar } from "@swanlab/ui";
---

分页条只做一件事：把「上一页 / 下一页 / 当前是第几页」画出来，并在用户点了的时候发出一个**合法**的目标页。数据请求、URL 状态、筛选重置都属于调用方——在实验列表页里，页码就住在 URL 里。组件模式在使用处声明：`mode="offset"` 或 `mode="cursor"`。

```example
pagination-bar/offset
```

## 何时用

| 情况 | 用 |
|---|---|
| 服务端给 `{ page, pages, total }` | `PaginationBar mode="offset"`，受控 `page` + `onPageChange` |
| 服务端只说「有没有上一页 / 下一页」 | `PaginationBar mode="cursor"`，`hasPrevious` / `hasNext` |
| 「全量 + 显式上限」的接口 | 不分页；命中上限时显示[截断说明](/principles/data-scale)与缩范围入口 |
| 组目录 + 展开后再取成员 | 「加载更多」只放在展开的组里，不用整页分页条 |
| 页内很多行怎么画 | 虚拟滚动是另一个轴，和分页互不替代 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `mode` | `offset \| cursor` | — | 分页协议 |
| `page` | `number` | — | offset：当前页，从 1 起 |
| `pages` | `number` | — | offset：总页数；`0` 是空结果 |
| `total` | `number` | — | offset：总行数，用于「第 a–b 条，共 n 条」 |
| `size` | `number` | — | offset：每页行数，只用于范围摘要，不代表有页码选择器 |
| `onPageChange` | `(page) => void` | — | offset：只会在 `1…pages` 内、且不等于当前页时被调用 |
| `hasPrevious` / `hasNext` | `boolean` | — | cursor：服务端说有没有 |
| `onPrevious` / `onNext` | `() => void` | — | cursor |
| `loading` | `boolean` | `false` | 两端禁用，`aria-busy="true"`，不发回调 |
| `disabled` | `boolean` | `false` | 两端禁用 |

## 变体

游标分页没有总页数，只画上一页 / 下一页：

```example
pagination-bar/cursor
```

## 状态

```example
pagination-bar/states
```

- **请求中**：两端禁用，`aria-busy` 暴露给辅助技术；布局不变。
- **空结果**（`pages=0` 或 `total=0`）：两端禁用，只显示「共 0 条」。不要把它改写成虚构的第 1 页。
- **首尾页**：越界的一端禁用；首尾都不会发出当前页、小于 1 或大于 `pages` 的值。
- **筛选或搜索变化**：由调用方重置到第 1 页，组件不替你做。

## 窄屏

390px 下摘要独占一行，上一页 / 下一页与「第 n / m 页」折到下一行；按钮高 ≥ 44px，页面没有横向溢出。把示例切到手机宽度即可核对。

## 无障碍

- 外层是 `<nav aria-label="分页">`；当前页带 `aria-current="page"`；请求中 `aria-busy`。
- 按钮是原生 `<button>`，禁用态用原生 `disabled`，键盘与读屏都按原生语义工作。

```do
**受控使用**：`page` 来自 URL 或状态，`onPageChange` 只负责更新它；搜索变化时把 page 重置为 1。
```

```dont
**在组件里请求下一页的数据，或把 `size` 当成页码选择器。** 分页条不知道数据从哪来；它只发合法翻页。
```

相关：[数据规模](/principles/data-scale)、[模式 · 实验列表](/patterns/experiment-list)、[模式 · 窄屏](/patterns/narrow)。
