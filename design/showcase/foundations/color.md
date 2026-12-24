---
title: 颜色
summary: 黄色是品牌，也是「你」；stone 中性色承载一切表面与文字；8 个状态与 8 个图表系列各自独立，明暗两态都给得出对比度证据。
order: 1
---

颜色在这个系统里只有一个来源：`design/tokens/tokens.json`，经 `pnpm tokens:build` 生成 CSS 变量（`--sl-*`），再经 `tokens:build:rn` 转成 React Native 的 hex。页面上的每个色块都从生成的 CSS 读取，所以这里显示的就是产品加载的值。

## 原则

- **一件事一种颜色。** 黄色只说「你 / agent 正在干活」；蓝与橙只做信息与警告；红只做失败与危险；图表系列色只给曲线。
- **明暗两态各自达标。** 文字、交互和状态配对 ≥ 4.5:1，焦点等非文字 ≥ 3:1，图表系列在两种画布上 ≥ 3:1；数字来自脚本，不手填。
- **不复制第二套色板。** 产品与 raft-ui 的兼容走别名层（`--foreground`、`--layer-*` 等指向同一批 `--sl-*`），不在应用仓库另写颜色。

## 品牌黄

默认主题的 `--sl-brand-400` 与 raft-design 的 yellow-400 同值（`oklch(0.8829 0.1623 91.9)`）。Boring Gray 把整条品牌色阶变成中性灰（下表就是 Boring 的值），黄色只在 `attention` 这一组里原样保留：`--sl-attention-you` 与它的软底，产品里只通过 `--you` / `--presence-busy` 出现。本站顶栏是站点标头，用的就是这个 yellow-400 的值，不是产品状态色。

```tokens
brand
```

```tokens
attention
```

## 中性 stone

表面、文字、边框都从这一列灰阶取值；Boring 主题把语义 token 指到这些灰阶上，而不是另调一组色。

```tokens
neutral
```

## 文字与表面

```tokens
text
```

`--sl-text-default` / `muted` / `disabled` / `inverse` 是四级文字色，下面那一串 `--sl-text-2xs…5xl` 是字号（见[字体](/foundations/typography)）。

```tokens
surface
```

## 状态

八个实验状态各有背景、文字、边框和图标四个维度，所有状态在四种宿主状态下都满足 4.5:1（证据见下方对比度表）。

```tokens
status
```

## 交互与危险操作

`interactive` 让动作语气与颜色一一对应：`primary` 是中性主操作，`secondary` / `ghost` 逐级降权，`danger` 是强危险操作。

```tokens
interactive
```

`interactive.danger.strong.*` 是实心危险动作的唯一口径：

- **实心按钮**：`--sl-interactive-danger-strong-surface` + `-foreground`，悬停改用 `-hover`；不要用透明度或 90% 混色冒充实色悬停。
- **普通表面上的危险文字/图标**：`--sl-interactive-danger-strong-text`；**危险边框或非装饰性 ring**：`-border`。
- **`--sl-status-crashed-*` 只表达 `CRASHED` 状态和 soft 提示**，不用于实心危险按钮。状态语义不能替代错误摘要，`CRASHED` / `FAILED` 即使有徽标也要写明发生了什么。

旧的 `--sl-interactive-danger-{bg,text,border}` 只作兼容别名，值分别与 `strong.surface / foreground / border` 对齐；新代码只用 `strong.*`。

## 图表系列

八色序列以蓝为首，紫色退到第 5 位；没有深色覆盖（[ADR 0001](/about/0001-chart-series-no-dark-override)）：深色下用各自的 dark 变体，不做 Boring 的再上色。

```tokens
chart.series
```

## 对比度证据

`pnpm tokens:contrast` 的两道门槛分开写：下面第一张表是文字、交互、危险边界与状态的配对（每个配对按 4.5:1 或 3:1 门槛在四种宿主状态下测），第二张是图表系列对两种画布。

```contrast
semantic
```

```contrast
chart
```

## 怎么选

| 你要… | 用 |
|---|---|
| 页面底、卡片底 | `--sl-surface-default`；浮起一层用 `--sl-surface-raised` |
| 正文 / 次要说明 / 禁用 | `--sl-text-default` / `-muted` / `-disabled` |
| 分隔线 / 控件边 / 强调边 | `--sl-border-subtle` / `-default` / `-strong` |
| 主按钮 | `--sl-interactive-primary-bg` + `-text`（中性，不是黄） |
| 危险且不可撤销（实心动作 / 确认按钮） | `--sl-interactive-danger-strong-surface` + `-foreground`，hover 用 `-hover` |
| 普通表面上的危险文案 / 图标 | `--sl-interactive-danger-strong-text` |
| 危险边框 / 非装饰性 ring | `--sl-interactive-danger-strong-border` |
| 崩溃 / 失败状态、soft 提示 | `--sl-status-crashed-*`（仅状态或提示，不做实心按钮） |
| 一条曲线 | `--sl-chart-series-<n>`，按系列顺序取，不要跳色 |
| 「这是你 / agent 在干活」 | `--you`、`--presence-busy`，此外不用黄 |

```do
**系列色按顺序取**：第 1 条曲线 `--sl-chart-series-1`，第 2 条 `-2`；超过 8 条用 `seriesColorIndex()` 回绕。
```

```dont
**把黄色当强调色用在按钮、选中行或焦点环上。** 黄色在产品里只有一个含义，拿它做强调会把「你」这个词说烂。
```

相关：[为什么是 Boring Gray](/principles/why-boring)、[主题](/foundations/themes)、[表面](/foundations/surfaces)。
