---
title: StatusBadge
summary: 把 ExperimentStatus 的八种值映射成固定的中文名称与状态 token；小号与 dot-only 用于紧凑列表，崩溃和失败必须在旁边给出错误摘要。
order: 4
status: adopted
category: feedback
related: [pagination-bar, empty-state]
import: import { StatusBadge } from "@swanlab/ui";
---

StatusBadge 是产品语义组件，不是通用彩色标签：`status` 只接受 `ExperimentStatus`，每种值都对应一组 `status.*` token 和固定文案。调用方传状态，不自己拼颜色、图标或「大概是什么状态」的文字。

```example
status-badge/states
```

## 何时用

| 情况 | 用 |
|---|---|
| 实验列表、详情头里的运行状态 | `StatusBadge status={experiment.status}` |
| 高密度行、第二行状态 | `size="sm"`；空间仍不够时省掉图标，而不是缩到看不清 |
| 已经很窄、旁边有明确实验名的单元格 | `dot`，保留组件自己的可访问名称 |
| 项目、用户、环境的普通标签 | 不用 StatusBadge；它没有这些语义，另选通用 Badge / Tag |
| `crashed` / `failed` 需要告诉人怎么办 | Badge + 旁边的错误摘要 / 重试入口；Badge 本身不解释原因 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` | `ExperimentStatus` | — | `running / finished / crashed / stopped / archived / pending / deleted / failed` |
| `showIcon` | `boolean` | `true` | 隐藏视觉图标；中文可访问名称不变 |
| `size` | `sm \| md` | `md` | 小号改变字号、间距与内边距，不改变状态语义 |
| `dot` | `boolean` | `false` | 只画 8px 状态点；`sm` 时为 6px，仍带 `role="status"` 与中文 `aria-label` |
| `className` | `string` | `''` | 布局扩展；不要用它覆盖状态色 |

## 状态不是错误说明

```example
status-badge/error-context
```

`crashed` 与 `failed` 都必须有邻近的错误摘要：列表至少放在行内或展开区，详情放在头部状态附近。当前组件没有 `errorSummary` prop，也不应该把这个长文本塞进 Badge；摘要、日志链接与重试动作是调用方的组合责任。

- `running` 可以另外组合数据新鲜度；心跳信息是旁边的独立内容，不是 Badge 的第六种颜色。
- `archived`、`pending`、`deleted` 的中性色不等于禁用整行；是否可点击由行与操作决定。
- 不用颜色顺序推断状态：默认 Badge 总有中文文字，dot-only 只用于空间真正受限且上下文明确的行。

## 无障碍与图标现状

- 默认与 dot-only 都保留 `role="status"` 和对应的中文 `aria-label`；`showIcon={false}` 不会删掉名称。
- 图标字符是装饰，`aria-hidden="true"`；读屏拿到的是状态名，不是 `▶`、`✕` 或 `⚠`。
- Badge 非交互，不把它做成只有 8px 的点击目标；需要查看详情时让实验名或独立按钮承担动作。
- 视觉图标已迁到 [Lucide 基线](/foundations/icons)：Play / Check / X / Square / Archive / Clock3 / Trash2 / TriangleAlert，全部装饰性、`currentColor`；移除图标或 dot-only 不会丢掉中文名称。running 的额外脉冲动画仍未添加，状态识别不依赖动画。

```do
**传领域状态，把错误摘要放在旁边**：`<StatusBadge status={run.status} size="sm" />`，crashed / failed 同行给出原因与下一步。
```

```dont
**自己给 Badge 填一套颜色，或只显示一个红点表示失败。** 状态色来自 token；dot-only 不能替代中文状态与错误摘要。
```

相关：[PaginationBar](/components/pagination-bar)、[EmptyState](/components/empty-state)、[图标](/foundations/icons)、[模式 · 实验列表](/patterns/experiment-list)。
