---
title: 主题
summary: 宿主只写一个 data-theme，四种状态解析为两套外观：Boring 浅色与 Boring 深色；raft-ui 读的 light/dark 类由它派生，两套系统不会分裂。
order: 5
---

主题在这个系统里只有一个输入：宿主在 `<html>` 上写的 `data-theme`。设计系统的 token（`--sl-*`）看它，raft-ui 看根节点上的 `.light` / `.dark` 类——后者由前者派生，所以宿主深色时不会出现「raft-ui 翻深色而 Boring 仍浅色」的分裂，反过来固定 `.light` 也不会让宿主声明的暗色失效。swanlab-web 的 `src/theme/themeMode.ts` 是这段派生的参考实现。

## 四种宿主状态

| 宿主写的是 | 解析为 | 说明 |
|---|---|---|
| 不写 / 任意其他值 | Boring 浅色 | `theme-boring.css` 把 `:root` 本身定义为 Boring 浅色，宿主删掉或改写属性也不会退回旧默认值 |
| `data-theme="light"` | Boring 浅色 | 显式浅色 |
| `data-theme="dark"` | Boring 深色 | 宿主的「深色」 |
| `data-theme="boring-dark"` | Boring 深色 | 显式 Boring 深色，与 `dark` 解析到同一组最终变量 |

`data-theme="boring"` 与不写等价。设计系统不提供「跟随系统」：是否跟随系统是宿主（产品）的决定，设计系统只消费最终的 `data-theme`。

## 本站顶栏的黄框

顶栏用的是 yellow-400（`--sl-attention-you` 的值；Boring 下 `--sl-brand-400` 本身会变中性），深色下换成 `--sl-surface-raised`。这是**设计系统自己的站点标头**（和 raft-design 文档站一样），不是产品里的状态色，也不是「黄色可以大面积用」的依据——在产品里，黄色只表示「你 / agent 正在干活」（见[为什么是 Boring Gray](/principles/why-boring)）。

## 与 raft-ui 同步

加载顺序决定谁赢：先 raft-ui 的样式（带 Tailwind preflight），再 `foundation.css` 与 `theme-boring.css`。后者的末尾是 95 个语义别名（`--foreground`、`--layer-*`、`--line-*`、`--fill-*`、`--you`、`--selected`…），全部指向同一批 `--sl-*`，所以 raft-ui 的组件放在一个 `[data-theme]` 容器里就会跟随 Boring。

## 局部明暗岛与受限查看器

局部明暗岛使用同一对输入：容器上的 `data-theme="boring"` / `data-theme="boring-dark"`，以及派生的 `.light` / `.dark` 类。`theme-boring.css` 不仅在 `:root` 上定义 Boring 浅色，也在显式 `[data-theme="boring"]` 上重述这些值，并恢复继承来的 foundation 浅色基线；因此深色根节点里的浅色岛不会漏入状态色、图表色或信息色的暗色值。raft-ui 别名层同样认局部类，不需要第二套颜色。

普通预览里，Light / Dark / Both 用独立 frame，Phone 也因此拥有真实的 375px 媒体查询视口。Raft artifact 禁止页面再创建 frame：站点检测到它的 `porthole` 宿主能力后，自动改用上述局部主题容器；Phone 此时是 **375px 内容宽度模型**，媒体查询仍跟随外层页面，界面会明确标注这个差别，不把它冒充真实设备视口。

## HUD：toast 的前景

Toast、tooltip 这类浮在页面上的 HUD 用 `--layer-hud` 做底，也就是图表 tooltip 的底色：浅色模式是深墨面板，深色模式仍是深面板。它的文字因此必须是这个面板自己的文字 token `--sl-chart-tooltip-text`（五种宿主状态 14.5–19.1:1），而不是 `--sl-text-inverse`——后者在深色模式是深墨，深墨落在深面板上就是 1:1（审核 A 的 P1，已修）。次级文字是同一文字色与底色的 70% 混合，仍 ≥ 10:1。

```example
themes/toast
```

点「保存」看真实的 raft-ui toast。Toast portal 挂在**当前文档的根节点**，不是示例的局部主题容器：在完整页面里请用顶栏切换全站明暗核对；普通独立 frame 的根在 frame 内，artifact 的无 frame 示例则跟随外层页面根主题，不能把局部 Light / Dark 当成 portal 的局部主题证明。

## 示例里的明暗

每个示例块右上角的 Page / Light / Dark / Both 就是上面的作用域：Page 跟随全站，Light 与 Dark 各自钉住，Both 并排显示两态。切换全站主题用顶栏的太阳 / 月亮，选择会保存在本地。

```example
themes/surfaces
```

```do
**由宿主写 `data-theme`，并派生出 raft-ui 的类**：两者只留一个输入源，避免两套系统各翻各的。
```

```dont
**在应用里再写一套主题 CSS 变量，或直接给 raft-ui 的 `--foreground` 赋具体颜色。** 颜色只能从 `tokens.json` 来一次。
```

相关：[颜色](/foundations/color)、[Token 流水线](/foundations/tokens)、[跨端](/cross-platform)。
