---
title: Section
summary: 详情页的分区标题与卡片网格：可选折叠、右侧操作和 1–4 列；子卡片由调用方组合，480px 以下多列收敛为单列。
order: 5
status: adopted
category: layout
related: [chart-panel, resizable-overlay]
import: import { Section } from "@swanlab/ui";
---

Section 负责「这一组内容叫什么、怎么排列、是否收起」，不负责卡片的数据请求与状态。标题、列数和操作由 Section 提供；`children` 里的图表卡、日志卡或配置卡仍由调用方组合。

```example
section/metrics
```

上面的「添加指标」会真的增加一张卡片，「折叠 / 展开」会收起整个网格。这个例子同时说明两件事：卡片内容由调用方持有，折叠状态则由 Section 自己持有。

## 何时用

| 情况 | 用 |
|---|---|
| 实验详情里的指标、日志、配置等命名分区 | `Section title="训练指标"` |
| 一组同构卡片要按 1–4 列排布 | `columns={3}`，子项直接放进网格 |
| 高成本的次级分区默认收起 | `collapsible defaultCollapsed` |
| 分区需要添加或更多操作 | `onAdd` / `headerActions`；动作逻辑留在调用方 |
| 整页导航、Tabs 或侧边栏分组 | 不用 Section；那是信息架构与导航组件的职责 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | — | 分区的 `<h2>`；过长时单行截断 |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | 卡片网格列数，不是根据内容自动猜列 |
| `collapsible` | `boolean` | `false` | 显示折叠按钮，按钮带 `aria-expanded` |
| `defaultCollapsed` | `boolean` | `false` | 只决定初始状态；不是受控 `collapsed` prop |
| `onAdd` | `() => void` | — | 显示带 Lucide Plus 的添加按钮，回调由调用方实现 |
| `addLabel` | `string` | `'添加'` | 添加按钮的可见中文名称 |
| `headerActions` | `ReactNode` | — | 标题右侧的额外控制，排在添加按钮之前 |
| `children` | `ReactNode` | — | 网格子项；Section 不替它们发请求或管理数据状态 |

## 布局与折叠

- 宽屏列数就是声明的 `columns`；不会让一张内容很多的卡片自动跨列。需要特殊布局时在子项自己的类里处理。
- 视口 **≤ 480px** 时，2 / 3 / 4 列都收敛为单列；1 列保持 1 列。卡片内容要允许收缩，不把固定宽度传给整页。
- 折叠后网格 `display: none`，内容不占据空间，也不进入键盘顺序；标题与右侧操作保留。
- `defaultCollapsed` 只在挂载时读取。需要 URL 或父级状态控制折叠时，先提升为明确的受控契约，不要通过重复挂载硬重置。

普通预览的 Phone 有真实 375px 媒体查询视口；Raft artifact 的 375px 内容模型不模拟 viewport 断点。这个组件的 ≤ 480px 收敛请在普通预览 Phone、整页 390px 或浏览器验收里核对。

## 无障碍与当前差距

- 分区名是 `<h2>`；折叠是原生按钮，名称在「折叠 / 展开」之间切换，并有 `aria-expanded`。
- 添加按钮使用 Lucide Plus（`aria-hidden`、`currentColor`）和原生文字标签，是[图标基线](/foundations/icons)的参考用法。
- 折叠 chevron 已使用 Lucide ChevronDown，添加使用 Plus；两者都 `aria-hidden`、`currentColor`，中文按钮名称与旋转状态由外层按钮承担。焦点环为中性 `--sl-accent-strong`；coarse pointer 下折叠为 44×44px，添加按钮至少 44×44px，桌面紧凑尺寸不变。

```do
**让 Section 管分区，让调用方管内容**：`columns={3}` 配同构卡片；添加、请求、错误与空态都由使用处明确组合。
```

```dont
**把 `defaultCollapsed` 当成受控状态，或为了桌面整齐把 4 列硬留到手机。** 多列在 ≤480px 必须回到一列。
```

相关：[ChartPanel](/components/chart-panel)、[ResizableOverlay](/components/resizable-overlay)、[图标](/foundations/icons)、[模式 · 窄屏](/patterns/narrow)。
