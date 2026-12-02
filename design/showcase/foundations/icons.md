---
title: 图标
summary: Lucide 是产品图标的基线：语义要对得上，颜色跟 currentColor，文字按钮里的图标是装饰，纯图标按钮必须有动作名；字符与 emoji 只是占位，不是可交付的图标。
order: 7
---

产品界面用 **Lucide**。Unicode 字符（`＋`、`⤢`、`⋯`）、emoji 和「形状差不多」的文字替代都是占位，不是可交付的图标系统——它们在不同平台上长得不一样，也没有无障碍名字。

```example
icons/usage
```

## 规则

- **语义对得上才用。** 用含义已确立的那个图标（`Plus`、`Maximize2`、`MoreHorizontal`、`ChevronDown`），不因为形状接近就借用。
- **颜色跟 `currentColor`。** 不给图标写品牌色；状态色来自与它同组的文字或控件用的同一个语义 token（例如 `--sl-status-running-icon`）。
- **尺寸两档。** 行内与控件里的图标 16px，主操作与标题栏 20px；`strokeWidth={2}`，除非组件规范另有说明。
- **文字 + 图标的按钮，名字来自文字。** 图标是装饰：`aria-hidden="true"`，不可聚焦。
- **纯图标按钮必须有动作名。** `aria-label` 写动作而不是图标名，例如「放大：loss」。
- **SVG 不进 Tab 顺序。** 原生按钮或链接拥有焦点、键盘行为与命中区。
- **不能只靠形状或颜色传达无障碍含义。** 状态文字或可访问标签必须承载同样的意思。

```tsx
import { Plus } from 'lucide-react'

<button type="button" onClick={onAdd}>
  <Plus aria-hidden="true" size={16} strokeWidth={2} />
  添加
</button>

<button type="button" aria-label={`放大：${metricKey}`} onClick={onExpand}>
  <Maximize2 aria-hidden="true" size={16} strokeWidth={2} />
</button>
```

## 现状（如实）

`Section` 的「添加」按钮已经按这条基线实现（Lucide、`aria-hidden`、`currentColor`、原生文字标签）。`StatusBadge` 与 `EmptyState` 的图标目前仍是字符 / emoji 占位（`▶ ✓ ✕ …`、`📊 🔍`），待迁到 Lucide；它们在组件页上会被标出来，不被当成范本。

## 跨端

Web 用 `lucide-react`；Mobile 用等价的矢量图标实现，沿用同一套语义名与 currentColor 规则，不复制 SVG 路径数据，也不引入第二份手维护的图标目录。尺寸与命中区的代码可以因平台而异，含义与无障碍标签保持一致。

```do
**图标跟文字走**：`<Plus aria-hidden /> 添加指标`，颜色继承按钮的文字色。
```

```dont
**用 `＋`、`⋯` 或 emoji 当图标，或给图标写死品牌黄。** 它们在另一台设备上就是另一个样子，而且没有名字。
```

相关：[组件 · Section](/components/section)、[模式 · 实验列表](/patterns/experiment-list)。
