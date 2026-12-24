---
title: Button
summary: 对照参考：设计系统早期自建的按钮，四种变体、三档尺寸、loading 与 disabled；产品按边界改用 raft-ui 的 Button，这一页讲清两者的差别与迁移路径。
order: 1
status: reference
category: actions
related: [pagination-bar]
import: import { Button } from "@swanlab/ui";
---

`@swanlab/ui` 的 Button 是 Phase 1b 的产物：原生 `<button>`，四个变体（primary / secondary / ghost / danger）、三档尺寸、一个 `loading` 状态和一个装饰用的 `icon` 槽。它仍然被画廊和少数早期消费者使用；swanlab-web 的外壳导航也从它引入，所以今天产品里**两套按钮入口并存**。边界定下后，新代码应使用 raft-ui 的 Button。

```example
button/variants
```

## 两套入口并存

```example
button/compare
```

左列是 `@swanlab/ui`，右列是 raft-ui。差别不在颜色——两者都读同一批 Boring token（raft-ui 通过别名层）——而在能力：raft-ui 的 Button 有 `on-frame`、`warning`、`icon-sm / icon-md / icon-lg` 等按用途定尺寸的变体，有基于 Base UI 的渲染插槽（`render={<a />}` 做链接按钮），有 `loadingLabel` 与保持焦点的忙碌态；`@swanlab/ui` 的 Button 没有这些，`loading` 时直接原生 `disabled`，会把焦点丢回页面。

| | `@swanlab/ui` Button | raft-ui Button |
|---|---|---|
| 变体 | primary（中性）/ secondary / ghost / danger（strong 实心危险） | primary（在 Boring 下同为中性）/ default / ghost / warning / danger / on-frame |
| 尺寸 | sm 28px、md 36px、lg 44px | md 32–34px、lg（触屏 44px）、xl（仅注册 / 登录表单）、三档图标尺寸 |
| 链接按钮 | 无（是 `<button>`） | `render={<a href />}` |
| 忙碌态 | 原生 `disabled`，焦点丢失 | `aria-disabled`，保持焦点与宽度，`loadingLabel` 命名 |
| 焦点环 | `--sl-accent-strong`（中性） | 中性，来自 raft-ui 的 focus 规则 |

## 何时用

| 情况 | 用 |
|---|---|
| 新写的任何按钮 | raft-ui `Button` |
| 需要是链接的「按钮」 | raft-ui `Button` + `render={<a />}`，不要用 `<button onClick>` 模拟导航 |
| 还在用 `@swanlab/ui` Button 的旧调用点 | 可以继续用；迁移时 `variant` 对照上表，`size="sm"` 对应 raft-ui 的 `md` |
| 一行里最轻的动作 | raft-ui `TextLink`，不是更小的按钮 |

## 解剖

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `primary \| secondary \| ghost \| danger` | `primary` | 颜色说动作种类：中性主操作、描边次操作、无框取消、strong 实心危险动作（`interactive.danger.strong.*`） |
| `size` | `sm \| md \| lg` | `md` | sm 28px、md 36px、lg 44px |
| `loading` | `boolean` | `false` | 显示转圈并禁用；宽度不变 |
| `icon` | `ReactNode` | — | 装饰图标，渲染在文字前，`aria-hidden` |
| 其余 | `ButtonHTMLAttributes` | — | 原生属性透传 |

## 状态

悬停只动底色：primary 微调亮度，secondary / ghost 切换中性表面，danger 切到 `--sl-interactive-danger-strong-hover`（不使用透明度或 `/90` 混色）。禁用是 50% 透明度；`loading` 时文字保留、前面换成转圈。主按钮是中性色——一个屏幕可以没有主按钮，也可以只有一个。`danger` 不使用 `status.crashed` 的软底；后者只表达状态和提示。

## 无障碍

- 文字按钮的名字来自可见文字；`icon` 槽是装饰（`aria-hidden`），纯图标按钮要自己传 `aria-label`。
- `loading` 目前是原生 `disabled`：聚焦中的按钮会丢焦点。这是与 raft-ui 的实质差距之一，迁移时由 raft-ui 的 `aria-disabled` 忙碌态解决。
- 焦点环已统一为中性 `--sl-accent-strong`。在 coarse pointer（触屏）上，所有尺寸都保留至少 44×44px 的命中区；桌面 sm/md/lg 尺寸不变。

```do
**新代码用 raft-ui Button**：`<Button variant="default" size="md">`；链接用 `render={<a href />}`。
```

```dont
**继续用 `@swanlab/ui` Button 写新页面，或把两个 Button 混在同一个工具栏里。** 两套尺寸与忙碌态语义不同，并排就会看出来。
```

相关：[PaginationBar](/components/pagination-bar)、[边界](/principles/boundaries)。
