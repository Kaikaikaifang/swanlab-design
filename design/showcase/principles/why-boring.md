---
title: 为什么是 Boring Gray
summary: 实验看板是被长时间阅读的工具界面：底色、文字和控件克制到「无聊」，黄色只留给「你」和「正在干活的 agent」。
order: 1
---

SwanLab 的第一版视觉是紫色品牌加渐变。2026-11-30 它被否决了，理由只有一句：「AI 味太冲」。取而代之的方向是深度对齐 raft-design 的视觉语言——Boring Gray：中性 stone 灰阶承载表面和文字，交互用中性强调，信息色与图表色各自独立，黄色有且只有一种含义。这不是审美偏好：一个研究者会盯着实验看板看几个小时，界面越安静，曲线上的变化越显眼。

## 三条原则

- **无聊到看不见界面。** 表面是 stone 灰阶，文字是深墨与两档灰；主按钮是中性色，不是品牌色。选中态用中性墨底加反色文字，焦点环用 `--sl-accent-strong`，不用黄色。
- **黄色只说一件事：这是你。** `--you`（direct-you）和 `--presence-busy`（agent 正在工作）是仅有的允许黄色的 token；`pnpm tokens:check` 会验证「黄色只出现在 `--you`、`--presence-busy`、`--presence-busy-soft`」。本站顶栏的黄框是站点自己的标头，不是产品里的状态色（见 [主题](/foundations/themes)）。
- **信息与图表不被「无聊」波及。** warning / info 保留各自的颜色，8 个图表系列色在明暗两态各自保持 3:1，且没有深色覆盖（[ADR 0001](/about/0001-chart-series-no-dark-override)）。

## 黄色在哪、不在哪

```tokens
attention
```

`--you` 是 Raft 的 yellow-400（`oklch(0.8829 0.1623 91.9)`，即默认主题的 `--sl-brand-400`；Boring 把品牌色阶整体变中性，黄只留在这组 attention token 里）。`--presence-busy` 用黄底深墨。除此之外没有黄：主按钮、选中行、焦点环、链接都是中性。

```do
**主按钮用 `--sl-interactive-primary-*`**：Boring 浅色下是 `oklch(0.925 0 0)` 的灰面加深墨文字，深色下是浅灰面加深墨文字。一个屏幕可以有零个主按钮。
```

```dont
**用品牌黄做主按钮或选中态。** 黄色在产品里只表示「你 / agent 在干活」；拿它做强调，等于把每个按钮都说成「这是你」。
```

## 怎么落到 token

| 决定 | 落点 | 证据 |
|---|---|---|
| 紫色品牌 → Raft yellow | `color.brand.*`、`--sl-brand-*` | PR #5 |
| slate → stone | `color.neutral.*`、`--sl-neutral-*` | PR #5 |
| Boring 成为默认 | `theme-boring.css`：`:root` 即 Boring 浅色，宿主改写或删掉 `data-theme` 也不会退回旧默认值 | PR #8、#13 |
| 选中 / 焦点中性化 | `--selected`、`--focus-ring`，Tab 焦点用 `--sl-accent-strong` | PR #12、#13 |
| 黄色白名单 | `--you`、`--presence-busy`、`--presence-busy-soft` | `pnpm tokens:check` |

```example
themes/surfaces
```

相关：[颜色](/foundations/color)（色阶与含义）、[主题](/foundations/themes)（四种宿主状态）、[ADR 0001](/about/0001-chart-series-no-dark-override)。
