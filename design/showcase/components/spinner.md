---
title: Spinner
summary: 小型、不确定时长的局部等待指示：sm / md / lg 与 brand / muted 两组外观，必须带描述实际动作的 label；不承担进度与最终结果。
order: 8
status: internal
category: feedback
related: [skeleton, button]
import: import { Spinner } from "@swanlab/ui";
---

Spinner 适合按钮、卡片角落或局部操作里的不确定等待。它只说「还在进行」，不说完成了多少，也不代替成功、失败与空态。大结构加载优先用 [Skeleton](/components/skeleton)。

```example
spinner/sizes
```

## 何时用

| 情况 | 用 |
|---|---|
| 保存、同步等短操作的按钮内状态 | `size="sm"`，可见文字说明动作 |
| 一张卡片正在刷新 | `md`，必要时 `color="muted"` 降低视觉权重 |
| 确实只有一个小区域在加载 | `lg`，不要放大成全页等待 |
| 有确定百分比 / 步骤 | 用进度条或步骤文本，不用 Spinner 猜测 |
| 首次加载已知页面结构 | Skeleton，而不是全屏 Spinner |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `sm \| md \| lg` | `md` | 16 / 24 / 32px |
| `color` | `brand \| muted` | `brand` | Boring 下为中性强调或减弱边框 |
| `label` | `string` | `'加载中'` | `role="status"` 的可访问名称，应写成实际动作 |
| `className` | `string` | `''` | 布局扩展 |

## 状态与无障碍

- `role="status" + aria-label` 让读屏知道等待存在；可见文字与 label 应说「正在保存指标」而不是只有「请稍候」。
- 完成、失败和取消都要结束 Spinner，并给出对应文本；它本身不会发请求或管理状态。
- 按钮需要保留宽度与可访问名称，不能只留下旋转图标；普通新按钮的忙碌语义直接使用 raft-ui Button。
- `prefers-reduced-motion: reduce` 下旋转停止（`animation: none`），但 `role="status"`、动作 label 与可见文字保留。Button / ChartPanel 内嵌的小 spinner 也遵守同一偏好。

```do
**局部、短时、带动作名称**：`<Spinner size="sm" label="正在保存指标" />`，旁边保留可读状态。
```

```dont
**用 Spinner 表示百分比、把整页交给一个旋转圈，或让失败后的按钮继续旋转。**
```

相关：[Skeleton](/components/skeleton)、[Button · 对照参考](/components/button)、[EmptyState](/components/empty-state)。
