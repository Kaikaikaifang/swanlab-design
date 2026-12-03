---
title: Tabs
summary: 对照参考：早期受控页签有 line / pill 与 disabled；新代码使用 raft-ui 的 Tabs / TabsList / TabsTab / TabsPanel，获得完整键盘行为与面板关联。
order: 12
status: reference
category: navigation
related: [button, section]
import: import { Tabs } from "@swanlab/ui";
---

`@swanlab/ui` 的 Tabs 只负责一组受控按钮：当前值与变化回调都在调用方。它仍用于早期切片，但新页面的详情导航已经使用 raft-ui；这一页保留迁移对照，不推荐继续扩展旧实现。

```example
tabs/compare
```

## 两套 API 对照

| 旧 `@swanlab/ui` | 新代码：raft-ui | 迁移要点 |
|---|---|---|
| `items=[{ value, label, disabled }]` | `TabsList` 内显式 `TabsTab value=...` | 从数据数组改为组合子节点 |
| `value` + `onChange` | `Tabs value` + `onValueChange` | 都受控；产品里通常由 URL 驱动 |
| `variant="line"` | `TabsList variant="underline"` | 语义都是下划线页签 |
| 调用方自己写当前内容 | `TabsPanel value={active}` | 保持 tab 与面板的值关联 |
| 点击与 Tab 键聚焦 | 完整的方向键 / Home / End 等键盘行为 | 不再自己补一套 roving focus |
| `pill` 单选样式 | 按场景选 raft-ui Tabs 或 SegmentedControl | 工具栏单选不要硬套页面 Tabs |

## 旧实现解剖（仅供维护）

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `TabItem<T>[]` | — | value / label / disabled |
| `value` | `T` | — | 当前项，组件不持状态 |
| `onChange` | `(value: T) => void` | — | 只有可用项被激活时调用 |
| `variant` | `line \| pill` | `line` | 下划线或分段胶囊 |
| `className` | `string` | `''` | 布局扩展 |

旧实现有原生 `role="tablist" / role="tab"`、`aria-selected` 与 disabled；焦点环使用中性 `--sl-accent-strong`。但它**没有完整的方向键导航与 TabsPanel 关联**，所以不要用这些 ARIA 角色推断完整键盘契约已经具备。

## 产品用法

实验详情是标准迁移例：路由决定 `activeTab`，`onValueChange` 只负责导航；`TabsPanel value={activeTab}` 承载当前路由 Outlet。这样刷新、分享与返回都能恢复同一页签，而不是把页签藏在组件内部状态。

```do
**新代码直接组合 raft-ui**：受控 `Tabs` + 具值 `TabsTab` + 对应 `TabsPanel`，需要 URL 状态时由路由持有。
```

```dont
**继续给旧 Tabs 加键盘补丁或新变体，或只换 ARIA 角色却没有对应面板。** 迁移到同一套完整实现。
```

相关：[Button · 对照参考](/components/button)、[模式 · 实验详情](/patterns/experiment-detail)、[边界](/principles/boundaries)。
