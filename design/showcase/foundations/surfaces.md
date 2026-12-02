---
title: 表面与边框
summary: 四层表面、三档边框、五档阴影：SwanLab 的界面是平的，层次靠边框与表面，不靠投影。
order: 4
---

表面回答「东西放在什么上面」，边框回答「东西到哪里为止」。SwanLab 跟随 raft-design 的做法：默认是平的，一个控件是按钮而不是一行文字，是因为它有边框或底色，不是因为它有影子。阴影 token 存在，但只用于真正浮起来的东西。

```example
themes/surfaces
```

## 表面

```tokens
surface
```

| token | 用在 |
|---|---|
| `--sl-surface-default` | 页面底、卡片底（Boring 浅色 `#ffffff`，深色 `#1c1917`） |
| `--sl-surface-raised` | 浮起一层：侧栏、次级面板、悬停的默认按钮 |
| `--sl-surface-overlay` | 浮层：弹层、菜单、对话框的底 |
| `--sl-surface-inset` | 凹进去：代码块、输入框、禁用填充 |

## 边框

```tokens
border
```

`--sl-border-subtle` 画分隔线与表格外框，`--sl-border-default` 画控件边与卡片边，`--sl-border-strong` 画需要强调的边与分隔块。边框颜色在每个宿主状态里都跟着表面重算，不在组件里写死。

## 阴影

```tokens
shadow
```

`--sl-shadow-sm` 用于卡片悬停，`--sl-shadow-md` 及以上只给浮层（tooltip、菜单、对话框）。按钮永远是平的。

```do
**用边框或表面区分层级**：卡片 `surface-default` + `border-default`，输入区 `surface-inset` 无边，浮层 `surface-overlay` + `shadow-md`。
```

```dont
**给每个卡片加投影来「做出层次」。** 投影多了，真正浮起来的东西就不再显眼；而且投影在深色模式下几乎看不见。
```

相关：[颜色](/foundations/color)、[主题](/foundations/themes)。
