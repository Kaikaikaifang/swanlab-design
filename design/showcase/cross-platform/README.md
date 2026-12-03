---
title: 跨端
summary: 一份 tokens.json 同时生成 Web / Desktop 的 CSS 与 Mobile 的 RN 主题；三端共享语义与产品规则，但各自保留真实宿主与设备验收。
order: -1
---

跨端同源不是「把 Web 页面缩小」，而是颜色、字号、间距和状态语义从同一份 token 出发，在 Web、Desktop 与 React Native 上生成各自可消费的产物。布局与交互则按宿主重新组合。

```example
cross-platform/theme-parity
```

示例左侧是 CSS 变量，右侧是生成的 RN 色值；它证明输出同源，**不冒充一台 RN 真机的渲染截图**。

## 一份源，两条产物线

| 产物 | 模式序列 / 消费 | 检查 |
|---|---|---|
| `foundation.css` | 默认 `:root` + `[data-theme="dark"]` | `tokens:check` 拒绝手改漂移 |
| `theme-boring.css` | Boring 默认、局部明暗岛、dark / boring-dark、raft-ui 别名 | 95 别名、5 宿主态、35 项对比 |
| `theme.generated.ts` | `theme / themeDark / themeBoring / themeBoringDark`，RN 可直接读 | 521 色叶通过 normalize-colors |

RN 的 `themeBoring` 是默认 → Boring 的完整主题；`themeBoringDark` 是默认 → dark → Boring → Boring Dark 的完整主题，消费方不再手抄合并顺序。

## 颜色不是字符串照搬

CSS 保留 OKLCH 等原始值；RN 只把解析类型为 `color` 的叶转换成 gamma sRGB hex（含 alpha），经过 OKLab 与线性 sRGB，越界通道按 `[0,1]` 截断。非颜色值保持原样，尺寸转 RN 可用的无单位数，字体为数组。

**不能**把 `var(--sl-...)`、CSS `color-mix` 或 Web 阴影字符串直接塞进 StyleSheet。RN 消费生成后的值，Web 消费 CSS 变量，二者都不再从第二份色板取色。

## 三端职责与证据

| 端 | 共享 | 独立验收 |
|---|---|---|
| Web | token、组件语义、数据契约、URL 与状态机 | 真实浏览器、生产构建、390px、真实后端只读验收 |
| Desktop | 同一 CSS / React 组合与窗口内状态 | 真实 Tauri 窗口、窗口尺寸、签名 / 公证 / 更新通道另行评估 |
| Mobile | 生成的 RN 主题与高频只读业务规则 | 真实设备 / 模拟器视觉、触控与导航；不能用 Web 截图代替 |

当前已验证的是 token 同源、宿主主题行为与 Web / 三端脚手架；**Mobile 真实业务页与设备视觉、Desktop 真实 Tauri 窗口及发布工程仍是后续验收**，本站不宣称三端完整产品都已交付。

```do
**从 tokens.json 改一次，生成 CSS 与 RN，再分别跑宿主验收。** 语义相同，交互按端取舍。
```

```dont
**在 mobile 手抄一套 hex，或把 Web 截图当成 RN / Desktop 已通过。**
```

相关：[Token 流水线](/foundations/tokens)、[主题](/foundations/themes)、[模式](/patterns)、[验证与测试](/about/testing)。
