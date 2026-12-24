---
title: Token 流水线
summary: tokens.json 是唯一的值来源：一份源生成 CSS、Boring 主题与 React Native 主题，三道漂移检查保证没有人手改生成物，也没有第二套色板。
order: 6
---

`design/tokens/tokens.json`（DTCG 格式）是唯一的颜色与数值来源。所有平台加载的都是从它生成的文件；手改生成物、或把主题覆盖复制成第二套色板，都是被检查拦下来的事。

## 从源到产物

```text
design/tokens/tokens.json
  ├─ pnpm tokens:build       → foundation.css（默认 :root + [data-theme="dark"]）
  │                            theme-boring.css（Boring :root、局部明暗岛、dark / boring-dark 覆盖、raft-ui 别名层）
  ├─ pnpm tokens:build:rn    → packages/core/src/theme.generated.ts（theme / themeDark / themeBoring / themeBoringDark）
  └─ scripts/build-tokens.mjs → uno-preset.ts 的消费方（apps/docs）读到同一批 --sl-*
```

| 产物 | 模式序列 | 形状 |
|---|---|---|
| `theme` | 默认 | 完整主题 |
| `themeDark` | `dark` | 部分覆盖树，保留作兼容 |
| `themeBoring` | 默认 → `boring` | 完整主题，消费方不需要再合并 |
| `themeBoringDark` | 默认 → `dark` → `boring` → `boring-dark` | 完整主题 |

模式覆盖写在 token 自己身上（`$extensions.modes`），不是一个独立的主题文件；图表系列色与信息状态色没有 Boring 专属的再上色，它们的默认 `dark` 变体在 `themeBoringDark` 里照样生效——这是继承的基座行为，不是 Boring 覆盖。

## 三道漂移检查

| 命令 | 失败条件 |
|---|---|
| `pnpm tokens:check` | 任一 CSS 文件与 `tokens.json` 不一致，或 raft-ui 兼容别名层的有效值 / 对比度守卫不过（95 个别名、5 种宿主状态、25 组检查） |
| `pnpm tokens:check:rn` | RN 输出与源不一致、任一颜色叶不能被 `normalize-colors` 解析、参考断言失败（538 个颜色叶） |
| `pnpm tokens:contrast` | 任一图表系列在两种画布上低于 3:1，或 120 组文字 / 交互 / 状态配对里任一低于门槛 |

本站的「一眼数据」与对比度表由 `scripts/showcase-metrics.mjs` 跑这些脚本生成，CI 用 `--check` 拒绝过期的数字。

## RN 颜色输出

只有解析后类型为 `color` 的 token 进入转换器：OKLCH 经 OKLab 与线性 sRGB 转成 `#rrggbb`（或 `#rrggbbaa`），越界值按通道裁剪到 [0, 1]；已有的 hex 与所有非颜色值原样保留，CSS 继续用 OKLCH 原文。

## 相关

[颜色](/foundations/color)、[主题](/foundations/themes)、[跨端](/cross-platform)、[验证与测试](/about/testing)。
